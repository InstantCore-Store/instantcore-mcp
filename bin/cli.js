#!/usr/bin/env node
'use strict';

/**
 * @instantcore/mcp - Zero-dependency Node 18+ stdio-to-Streamable-HTTP MCP bridge.
 *
 * CRITICAL STDIO INVARIANT:
 *   - stdout is reserved strictly for JSON-RPC 2.0 messages.
 *   - ALL diagnostics, startup banners, and errors go exclusively to stderr (console.error).
 */

const PKG_VERSION = '1.0.2';
const DEFAULT_MCP_URL = 'https://api.instantcore.store/mcp';
const DEFAULT_PROTOCOL_VERSION = '2026-07-28';

function parseArgs(argv) {
  const opts = {
    url: String(process.env.INSTANTCORE_MCP_URL || DEFAULT_MCP_URL).trim(),
    apiKey: String(process.env.INSTANTCORE_API_KEY || '').trim(),
    timeoutMs: Math.max(3000, parseInt(process.env.INSTANTCORE_MCP_TIMEOUT_MS || '30000', 10) || 30000),
    showHelp: false,
    showVersion: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.showHelp = true;
    } else if (arg === '--version' || arg === '-v') {
      opts.showVersion = true;
    } else if (arg === '--url' && argv[i + 1]) {
      opts.url = String(argv[++i]).trim();
    } else if (arg.startsWith('--url=')) {
      opts.url = arg.slice('--url='.length).trim();
    } else if (arg === '--api-key' && argv[i + 1]) {
      opts.apiKey = String(argv[++i]).trim();
    } else if (arg.startsWith('--api-key=')) {
      opts.apiKey = arg.slice('--api-key='.length).trim();
    } else if (arg === '--timeout' && argv[i + 1]) {
      opts.timeoutMs = Math.max(3000, parseInt(argv[++i], 10) || 30000);
    }
  }
  return opts;
}

const config = parseArgs(process.argv.slice(2));

if (config.showVersion) {
  console.error(`@instantcore/mcp v${PKG_VERSION}`);
  process.exit(0);
}

if (config.showHelp) {
  console.error(
    [
      `@instantcore/mcp v${PKG_VERSION} - Streamable HTTP stdio bridge`,
      '',
      'Usage:',
      '  npx -y @instantcore/mcp [--url https://api.instantcore.store/mcp] [--api-key ic_test_...]',
      '',
      'Environment variables:',
      '  INSTANTCORE_MCP_URL         Remote MCP endpoint (default: https://api.instantcore.store/mcp)',
      '  INSTANTCORE_API_KEY         Optional X-API-Key (ic_test_ sandbox or ic_live_ production key)',
      '  INSTANTCORE_MCP_TIMEOUT_MS  HTTP request timeout in ms (default: 30000)',
    ].join('\n')
  );
  process.exit(0);
}

if (typeof fetch !== 'function') {
  console.error('[instantcore-mcp] Error: Node.js 18+ with built-in fetch is required.');
  process.exit(1);
}

let negotiatedProtocolVersion = DEFAULT_PROTOCOL_VERSION;
let useContentLengthFraming = false;

function writeStdoutMessage(obj) {
  const payload = JSON.stringify(obj);
  if (useContentLengthFraming) {
    const byteLen = Buffer.byteLength(payload, 'utf8');
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${payload}`);
  } else {
    process.stdout.write(`${payload}\n`);
  }
}

async function forwardJsonRpcMessage(msg) {
  const hasId = Boolean(msg && typeof msg === 'object' && Object.prototype.hasOwnProperty.call(msg, 'id') && msg.id !== undefined);

  if (msg && msg.method === 'initialize' && msg.params && msg.params.protocolVersion) {
    negotiatedProtocolVersion = String(msg.params.protocolVersion).trim() || DEFAULT_PROTOCOL_VERSION;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);
  try {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': negotiatedProtocolVersion,
      'User-Agent': `instantcore-mcp-stdio/${PKG_VERSION}`,
    };
    if (config.apiKey) {
      headers['X-API-Key'] = config.apiKey;
    }

    const res = await fetch(config.url, {
      method: 'POST',
      headers,
      body: JSON.stringify(msg),
      signal: controller.signal,
    });

    const respProto = res.headers.get('mcp-protocol-version');
    if (respProto) {
      negotiatedProtocolVersion = respProto.trim();
    }

    if (res.status === 202) {
      return;
    }

    const text = await res.text();
    if (!text.trim()) {
      if (hasId && !res.ok) {
        writeStdoutMessage({
          jsonrpc: '2.0',
          id: msg.id,
          error: {
            code: -32000,
            message: `Remote MCP server returned HTTP ${res.status} with empty body.`,
          },
        });
      }
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (_) {
      console.error(`[instantcore-mcp] Non-JSON response (HTTP ${res.status}): ${text.slice(0, 200)}`);
      if (hasId) {
        writeStdoutMessage({
          jsonrpc: '2.0',
          id: msg.id,
          error: {
            code: -32000,
            message: `Remote MCP server returned non-JSON payload (HTTP ${res.status}).`,
          },
        });
      }
      return;
    }

    if (hasId || (parsed && typeof parsed === 'object' && (parsed.result !== undefined || parsed.error !== undefined))) {
      writeStdoutMessage(parsed);
    }
  } catch (err) {
    const reason = err && err.name === 'AbortError' ? `Request timed out after ${config.timeoutMs}ms` : err?.message || 'Network error';
    console.error(`[instantcore-mcp] Forward error: ${reason}`);
    if (hasId) {
      writeStdoutMessage({
        jsonrpc: '2.0',
        id: msg.id,
        error: {
          code: -32000,
          message: `MCP transport error: ${reason}`,
        },
      });
    }
  } finally {
    clearTimeout(timer);
  }
}

let inFlight = Promise.resolve();
function enqueueRawJson(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return;
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    console.error(`[instantcore-mcp] Invalid JSON on stdin: ${err.message}`);
    writeStdoutMessage({
      jsonrpc: '2.0',
      id: null,
      error: {
        code: -32700,
        message: 'Parse error: malformed JSON received on stdio.',
      },
    });
    return;
  }
  inFlight = inFlight.then(() => forwardJsonRpcMessage(parsed)).catch((err) => {
    console.error(`[instantcore-mcp] Unhandled dispatch error: ${err?.message || err}`);
  });
}

let inputBuffer = Buffer.alloc(0);

function drainInputBuffer() {
  while (inputBuffer.length > 0) {
    // Strip leading whitespace/newlines before checking framing
    let lead = 0;
    while (lead < inputBuffer.length && (inputBuffer[lead] === 0x0a || inputBuffer[lead] === 0x0d)) {
      lead += 1;
    }
    if (lead > 0) {
      inputBuffer = inputBuffer.subarray(lead);
    }
    if (inputBuffer.length === 0) return;

    const preview = inputBuffer.subarray(0, Math.min(32, inputBuffer.length)).toString('utf8');
    if (/^Content-Length:/i.test(preview)) {
      useContentLengthFraming = true;
      const headerEndIdx = inputBuffer.indexOf('\r\n\r\n');
      if (headerEndIdx === -1) return;
      const headerStr = inputBuffer.subarray(0, headerEndIdx).toString('utf8');
      const lenMatch = headerStr.match(/Content-Length:\s*(\d+)/i);
      if (!lenMatch) {
        inputBuffer = inputBuffer.subarray(headerEndIdx + 4);
        continue;
      }
      const bodyLen = parseInt(lenMatch[1], 10);
      const totalNeeded = headerEndIdx + 4 + bodyLen;
      if (inputBuffer.length < totalNeeded) return;
      const bodyBuf = inputBuffer.subarray(headerEndIdx + 4, totalNeeded);
      inputBuffer = inputBuffer.subarray(totalNeeded);
      enqueueRawJson(bodyBuf.toString('utf8'));
      continue;
    }

    const nlIdx = inputBuffer.indexOf(0x0a);
    if (nlIdx === -1) return;
    const lineBuf = inputBuffer.subarray(0, nlIdx);
    inputBuffer = inputBuffer.subarray(nlIdx + 1);
    enqueueRawJson(lineBuf.toString('utf8'));
  }
}

process.stdin.on('data', (chunk) => {
  const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, 'utf8');
  inputBuffer = Buffer.concat([inputBuffer, buf]);
  drainInputBuffer();
});

process.stdin.on('end', () => {
  if (inputBuffer.length > 0) {
    enqueueRawJson(inputBuffer.toString('utf8'));
    inputBuffer = Buffer.alloc(0);
  }
  inFlight.finally(() => process.exit(0));
});

process.on('SIGINT', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));

console.error(`[instantcore-mcp] Ready (stdio -> ${config.url}, auth=${config.apiKey ? 'configured' : 'public-readonly'})`);

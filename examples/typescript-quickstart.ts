/**
 * InstantCore Volume & Partner API - Zero-Dependency TypeScript MCP Quickstart
 *
 * Connects directly to the live Streamable HTTP MCP server
 * (https://api.instantcore.store/mcp) using Node 18+ built-in fetch:
 *   1. JSON-RPC 2.0 initialize handshake
 *   2. tools/list (verifies all 11 MCP tools)
 *   3. tools/call -> search_catalog (public, no API key required)
 *   4. tools/call -> get_quote_and_checkout (7-rail 0%-fee USDT/USDC quote)
 *   5. Optional: tools/call -> get_account_balance (when INSTANTCORE_API_KEY is set)
 *
 * Run:
 *   npx tsx examples/typescript-quickstart.ts
 *   node --experimental-strip-types examples/typescript-quickstart.ts
 */

const MCP_URL = (process.env.INSTANTCORE_MCP_URL || 'https://api.instantcore.store/mcp').trim();
const API_KEY = (process.env.INSTANTCORE_API_KEY || '').trim();
const PROTOCOL_VERSION = '2026-07-28';

interface JsonRpcResponse<T = unknown> {
  jsonrpc: '2.0';
  id: number | string | null;
  result?: T;
  error?: { code: number; message: string; data?: unknown };
}

interface McpTool {
  name: string;
  description?: string;
}

interface McpToolCallResult {
  content?: Array<{ type: string; text?: string }>;
  isError?: boolean;
}

let rpcId = 1;

async function mcpCall<T>(method: string, params: Record<string, unknown> = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    'MCP-Protocol-Version': PROTOCOL_VERSION,
  };
  if (API_KEY) {
    headers['X-API-Key'] = API_KEY;
  }

  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: rpcId++,
      method,
      params,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`MCP HTTP ${res.status}: ${errText.slice(0, 300)}`);
  }

  const payload = (await res.json()) as JsonRpcResponse<T>;
  if (payload.error) {
    throw new Error(`MCP RPC Error ${payload.error.code}: ${payload.error.message}`);
  }
  if (payload.result === undefined) {
    throw new Error(`MCP RPC returned empty result for ${method}`);
  }
  return payload.result;
}

function parseToolTextJson<T = Record<string, unknown>>(callResult: McpToolCallResult): T {
  const textChunk = (callResult.content || []).find((c) => c.type === 'text' && typeof c.text === 'string');
  if (!textChunk?.text) {
    throw new Error('MCP tool response contained no text content.');
  }
  return JSON.parse(textChunk.text) as T;
}

async function main(): Promise<void> {
  console.log(`[1/4] Initializing Streamable HTTP MCP session at ${MCP_URL} ...`);
  const initRes = await mcpCall<{ serverInfo?: { name: string; version: string }; protocolVersion?: string }>(
    'initialize',
    {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: 'instantcore-ts-quickstart', version: '1.1.0' },
    }
  );
  console.log('      Connected:', initRes.serverInfo || initRes);

  console.log('[2/4] Listing MCP tools (tools/list) ...');
  const listRes = await mcpCall<{ tools: McpTool[] }>('tools/list', {});
  const toolNames = (listRes.tools || []).map((t) => t.name);
  console.log(`      Found ${toolNames.length} tools:`, toolNames.join(', '));

  console.log('[3/4] Calling search_catalog (query="chatgpt", no_card_only=true, limit=5) ...');
  const searchRaw = await mcpCall<McpToolCallResult>('tools/call', {
    name: 'search_catalog',
    arguments: {
      query: 'chatgpt',
      no_card_only: true,
      limit: 5,
    },
  });
  const searchData = parseToolTextJson<{
    items?: Array<{ sku: string; title: string; retail_price_usd?: number; wholesale_tier3_price_usd?: number }>;
    results?: Array<{ sku: string; title: string; retail_price_usd?: number; wholesale_tier3_price_usd?: number }>;
  }>(searchRaw);

  const matches = searchData.items || searchData.results || [];
  if (matches.length === 0) {
    throw new Error('No catalog matches returned for query="chatgpt".');
  }
  const topSku = matches[0].sku;
  console.log(`      Top match: ${topSku} (${matches[0].title})`);

  console.log(`[4/4] Calling get_quote_and_checkout (sku="${topSku}", quantity=1, payment_rail="web3") ...`);
  const quoteRaw = await mcpCall<McpToolCallResult>('tools/call', {
    name: 'get_quote_and_checkout',
    arguments: {
      sku: topSku,
      quantity: 1,
      payment_rail: 'web3',
    },
  });
  const quoteData = parseToolTextJson<Record<string, unknown>>(quoteRaw);
  console.log('      Live 7-rail USDT/USDC Quote:', JSON.stringify(quoteData, null, 2));

  if (API_KEY) {
    console.log('[Bonus] Calling get_account_balance with configured X-API-Key ...');
    const balRaw = await mcpCall<McpToolCallResult>('tools/call', {
      name: 'get_account_balance',
      arguments: {},
    });
    console.log('      Wallet Balance:', JSON.stringify(parseToolTextJson(balRaw), null, 2));
  } else {
    console.log('Tip: Set INSTANTCORE_API_KEY=ic_test_... to test get_account_balance and place_wholesale_order.');
  }
}

main().catch((err) => {
  console.error('[typescript-quickstart] Error:', err instanceof Error ? err.message : err);
  process.exit(1);
});

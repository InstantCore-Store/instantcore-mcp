# InstantCore MCP Server (`store.instantcore/wholesale-marketplace`)

[![Glama MCP Score](https://glama.ai/mcp/servers/InstantCore-Store/instantcore-mcp/badges/score.svg)](https://glama.ai/mcp/servers/InstantCore-Store/instantcore-mcp)
[![MCPTry Security Grade A](https://img.shields.io/badge/MCPTry-Security_Grade_A_(121ms)-10b981?style=flat-square)](https://mcptry.com/)
[![SealKeeper 29/29 Verified](https://img.shields.io/badge/SealKeeper-29%2F29_Verified-cd7f32?style=flat-square)](https://instantcore.store/.well-known/mcp/server-card.json)
[![MCP Protocol](https://img.shields.io/badge/MCP-Streamable_HTTP_%2B_stdio-3b82f6?style=flat-square)](https://api.instantcore.store/mcp)
[![Settlement](https://img.shields.io/badge/Settlement-7_Rails_0%25_USDT%2FUSDC-10b981?style=flat-square)](https://instantcore.store/developers/)

**MCP Server v1.1.0 (protocol `2026-07-28`)** and zero-dependency Node 18+ stdio bridge for the **InstantCore** Volume & Partner API (`https://api.instantcore.store/mcp`), providing live access to **760+ digital plans across 150+ brands** (AI, developer tools, cloud, creator suites, VPNs, and digital vouchers).

- **Primary Zero-Install Remote Streamable HTTP (MCP `2026-07-28`)**: `https://api.instantcore.store/mcp` (`"url": "https://api.instantcore.store/mcp"`)
- **Optional Local Stdio Bridge from GitHub**: `npx -y github:InstantCore-Store/instantcore-mcp` (or `git clone https://github.com/InstantCore-Store/instantcore-mcp.git && node ./bin/cli.js`)
- **MCP Registry Identifier**: `store.instantcore/wholesale-marketplace` (`MCP Server v1.1.0`, protocol `2026-07-28`)
- **MCP Discovery & Server Card**: `https://instantcore.store/.well-known/mcp.json` | `https://instantcore.store/.well-known/mcp/server-card.json`
- **Universal Commerce Protocol (v2026-08-25)**: `https://instantcore.store/.well-known/ucp`
- **Live Public CSV Price Sheet**: `GET https://api.instantcore.store/catalog.csv` (RFC-4180 CSV, no auth required)
- **OpenAPI 3.1 Spec (v5.1.0)**: `https://instantcore.store/openapi.json` (also `https://api.instantcore.store/openapi.json`)
- **Storefront & Free Sandbox Keys (`ic_test_`)**: https://instantcore.store/ | https://instantcore.store/developers/
- **Settlement (7 0%-Fee Stablecoin Rails)**: Polygon (default, USDT & USDC), Arbitrum (USDT & USDC), Base (USDC), and BNB Chain BEP-20 (USDT & USDC). Test top-ups start at `$1+` (`POST /v1/b2b/topup`, `polygon_usdt` default; live CEX minimums: Bybit/KuCoin/MEXC `$1`, Binance `$3` Polygon / `$5` BSC, Bitget `$5` BSC, Coinbase `$0.01` Base USDC). Volume tiers: Tier 1 Retail (`$0+`), Tier 1.5 Starter (`$4.90+`), Tier 2 VIP (`$24.75+`), Tier 3 Wholesale (`$99+`).

## 30s MCP Quick-Start & 60s $0.79 Live Smoke Test

### 30-Second Zero-Auth MCP Discovery

Inspect live catalog availability and tiered USDT/USDC quotes immediately with zero API key:

```bash
curl -sS https://api.instantcore.store/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_catalog","arguments":{"query":"outlook","limit":3}}}'
```

### 60-Second $0.79 Live Smoke Test (`outlook-oauth2-acc`)

Verify real end-to-end automated delivery for `$0.79` using either path:

1. **Pre-Funded Wallet (`$1.00` 0%-Fee Polygon/Base Self-Custody Top-Up)**:
   - Mint a free key pair (`ic_test_` + `ic_live_`) in `<60s` with zero CAPTCHA at https://instantcore.store/developers/.
   - Call `create_topup_invoice` (`amount_usd: 1.00`, `network: "polygon"` or `"base"`), send `1.00` USDT/USDC on-chain, call `verify_topup_tx`, and run `place_wholesale_order` with `{"sku":"outlook-oauth2-acc","quantity":1,"idempotency_key":"smoke-001"}`.
2. **Stateless Agentic Payment (`POST /v1/x402/order`, HTTP 402 v2)**:
   - Send a stateless order request to `https://api.instantcore.store/v1/x402/order` for `{"sku":"outlook-oauth2-acc","qty":1}` to receive the `HTTP 402` v2 payment challenge, attach the signed on-chain payment proof header, and receive instant automated fulfillment with zero account balance pre-funding.

## Available MCP Tools (11)

| Tool | Auth Required | Description |
| --- | --- | --- |
| `search_catalog` | Optional (Public) | Search 760+ live in-stock SKUs across 150+ brands by keyword, category, `instant_only`, `no_card_only`, or `max_price_usd`. |
| `get_brand_hub` | Optional (Public) | Inspect a brand hub (e.g. `openai_chatgpt`, `capcut`, `spotify`, `google_gemini`, `nordvpn`) with all active SKUs, delivery formats, and tiered USDT/USDC pricing. |
| `compare_usdt_savings` | Optional (Public) | Compare InstantCore 0%-fee multi-chain USDT & USDC prices across T1/T2/T3 tiers against reference US retail benchmarks. |
| `get_quote_and_checkout` | Optional (Public) | Get an exact live quote across T1/T1.5/T2/T3 tiers (`$0+ / $4.90+ / $24.75+ / $99.00+`) for any SKU and quantity (`1..20`), upfront prerequisites, 7-rail Web3/CEX checkout links, and ready-to-call `place_wholesale_order` arguments. |
| `get_totp_code` | No (Local) | Generate a 6-digit RFC 6238 SHA-1 TOTP 2FA authenticator code locally from a Base32 secret (`code`, `seconds_remaining`, `period: 30`), with zero external network calls. |
| `get_account_balance` | Yes (`X-API-Key` / Bearer / `api_key`) | Check unified USD wallet balance (funded via 7-rail USDT & USDC) and active volume tier (or `$1,000.00` simulated T3 balance with `ic_test_`). |
| `place_wholesale_order` | Yes (`X-API-Key` / Bearer / `api_key`) | Place an idempotent automated order (`sku`, `quantity`, `idempotency_key`, optional `target_account`, `allow_assisted`, `acknowledge_card_required`). Zero side effects with `ic_test_`. |
| `get_order_status` | Yes (`X-API-Key` / Bearer / `api_key`) | Fetch live order status and delivered credentials by numeric `order_id` or opaque `IC-` `public_ref`. |
| `create_topup_invoice` | Yes (`ic_live_` / `ic_b2b_`) | Create or reuse a 0%-fee USDT/USDC deposit invoice via `/v1/b2b/topup` (`amount_usd`, `network`, `token`, optional `pay_rail`). |
| `verify_topup_tx` | Yes (`ic_live_` / `ic_b2b_`) | Submit an on-chain EVM deposit `tx_hash` (and optional `invoice_id`) to `/v1/b2b/verify-tx` for immediate verification and wallet credit. |
| `open_order_support_ticket` | Yes (`X-API-Key` / Bearer / `api_key`) | Open an idempotent warranty or delivery support claim (`order_id`, `reason`, optional `evidence_text`, `screenshot_url`) via `/v1/b2b/orders/:id/claim`. |

## 1-Click Client Setup

Omit the `X-API-Key` header if you only need read-only discovery and quoting (`search_catalog`, `get_brand_hub`, `compare_usdt_savings`, `get_quote_and_checkout`).

### 1. Claude Code (1-Command CLI)

```bash
# Public read-only discovery & quoting (no key required)
claude mcp add --transport http instantcore https://api.instantcore.store/mcp

# Authenticated (free ic_test_ sandbox or funded ic_live_ key)
claude mcp add --transport http instantcore https://api.instantcore.store/mcp \
  --header "X-API-Key: ic_test_your_sandbox_key_here"
```

### 2. Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "instantcore": {
      "type": "streamable-http",
      "url": "https://api.instantcore.store/mcp",
      "headers": {
        "X-API-Key": "ic_test_your_sandbox_key_here"
      }
    }
  }
}
```

### 3. Claude Desktop (`claude_desktop_config.json`)

**Primary Zero-Install Remote Streamable HTTP (MCP `2026-07-28`)** (`"url": "https://api.instantcore.store/mcp"`):

```json
{
  "mcpServers": {
    "instantcore": {
      "url": "https://api.instantcore.store/mcp",
      "headers": {
        "X-API-Key": "ic_test_your_sandbox_key_here"
      }
    }
  }
}
```

**Optional Local Stdio Bridge from GitHub** (Node 18+):

```json
{
  "mcpServers": {
    "instantcore": {
      "command": "npx",
      "args": ["-y", "github:InstantCore-Store/instantcore-mcp"],
      "env": {
        "INSTANTCORE_API_KEY": "ic_test_your_sandbox_key_here"
      }
    }
  }
}
```

Or run directly from a local clone:

```bash
git clone https://github.com/InstantCore-Store/instantcore-mcp.git && node ./bin/cli.js
```

### 4. Windsurf (`~/.codeium/windsurf/mcp_config.json`)

```json
{
  "mcpServers": {
    "instantcore": {
      "serverUrl": "https://api.instantcore.store/mcp",
      "headers": {
        "X-API-Key": "ic_test_your_sandbox_key_here"
      }
    }
  }
}
```

### 5. Cline (`cline_mcp_settings.json`)

```json
{
  "mcpServers": {
    "instantcore": {
      "type": "streamableHttp",
      "url": "https://api.instantcore.store/mcp",
      "headers": {
        "X-API-Key": "ic_test_your_sandbox_key_here"
      },
      "disabled": false
    }
  }
}
```

### 6. OpenAI Codex (`~/.codex/config.toml` or CLI)

```bash
codex mcp add instantcore --url https://api.instantcore.store/mcp
```

Or add to `~/.codex/config.toml`:

```toml
[mcp_servers.instantcore]
url = "https://api.instantcore.store/mcp"
http_headers = { "X-API-Key" = "ic_test_your_sandbox_key_here" }
```

## Starter Examples (`examples/`)

Ready-to-run integration templates are included in [`examples/`](./examples/):

- [`examples/n8n-wholesale-fulfillment.json`](./examples/n8n-wholesale-fulfillment.json): Importable 6-node production n8n MCP workflow (`Webhook Trigger` -> `MCP Client Tool` -> `Balance Guard IF` -> `place_wholesale_order` -> `Credential Parser` -> `Respond to Webhook`).
- [`examples/python-quickstart.py`](./examples/python-quickstart.py): Zero-dependency Python 3 script solving the 15-bit SHA-256 PoW challenge to mint keys (`POST /v1/b2b/accounts`), reading live `GET /catalog.csv`, and placing an `ic_test_` sandbox order.
- [`examples/typescript-quickstart.ts`](./examples/typescript-quickstart.ts): Zero-dependency TypeScript script invoking Streamable HTTP `/mcp` (`initialize`, `tools/list`, `search_catalog`, and `get_quote_and_checkout`).
- [`examples/chatgpt-custom-gpt-actions.md`](./examples/chatgpt-custom-gpt-actions.md): 1-click OpenAPI 3.1 Custom GPT Actions setup using `https://instantcore.store/openapi.json`.

## Free Sandbox Testing (`ic_test_`)

Mint a free sandbox key (`ic_test_...`) and production key (`ic_live_...`) in under 60 seconds with zero CAPTCHAs at https://instantcore.store/developers/ (or programmatically via `GET https://api.instantcore.store/v1/web/pow-challenge` + `POST https://api.instantcore.store/v1/b2b/accounts`).

All `ic_test_` calls return simulated Tier 3 balances (`$1,000.00`) and test credentials with zero database mutations or charges.

## REST, CSV, Panel & Webhook Endpoints

- **MCP Server v1.1.0 (protocol `2026-07-28`)**: `POST https://api.instantcore.store/mcp` (`"url": "https://api.instantcore.store/mcp"`)
- **Universal Commerce Protocol (`v2026-08-25`)**: `GET https://instantcore.store/.well-known/ucp`
- **Live CSV Feed**: `GET https://api.instantcore.store/catalog.csv` (no auth; columns: `sku,service_id,title,brand,category,delivery_mode,card_required,stock,price_usd,tier2_usd,tier3_usd,warranty_days,delivery_speed`)
- **Live JSON Catalog**: `GET https://api.instantcore.store/catalog` (`?include_assisted=1&no_card_only=1`)
- **OpenAPI 3.1 Spec (`v5.1.0`)**: `GET https://instantcore.store/openapi.json` (direct: `GET https://api.instantcore.store/openapi.json`)
- **PerfectPanel / SMM v2**: `POST https://api.instantcore.store/api/v2` (default `Package` mode; supports `?rate_scale=1000&no_card_only=1` and read-only `key=ic_demo_readonly&action=services`)
- **Bot-T.com Webhook**: `POST https://api.instantcore.store/v1/bott/webhook`
- **SellAuth / SellApp Plain-Text**: `POST https://api.instantcore.store/v1/dynamic/plain`

## Custom MCP, x402 & Non-Custodial Storefront Engineering

Need production agentic commerce infrastructure built on the same verified stack (`MCPTry Grade A`, `SealKeeper 29/29`, 7-rail 0%-fee EVM settlement)?

- **$99 - 24h MCP / x402 & Storefront Fast-Audit**: Full security, protocol compliance, latency, and checkout conversion audit (`100%` credited toward any engineering sprint).
- **$350-$1,500 - Custom Streamable HTTP MCP & x402 Agentic Payment Sprint**: Production MCP server (`2026-07-28`), `HTTP 402` v2 pay-per-call settlement, and automated discovery manifests (`5-day` delivery, milestone or escrow).
- **$249-$499 - Turnkey 8-Locale Non-Custodial Crypto Telegram & Web Storefront**: Static multi-locale web catalog, Telegram storefront bot, and direct on-chain USDT/USDC settlement rails.
- **Contact**: Email `hello@instantcore.store` or message `https://t.me/InstantCore`.

## License

MIT

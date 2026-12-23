# InstantCore MCP Server (`store.instantcore/wholesale-marketplace`)

[![Glama MCP Score](https://glama.ai/mcp/servers/InstantCore-Store/instantcore-mcp/badges/score.svg)](https://glama.ai/mcp/servers/InstantCore-Store/instantcore-mcp)
[![SealKeeper Bronze](https://img.shields.io/badge/SealKeeper-Bronze_(5%2F5)-cd7f32?style=flat-square)](https://instantcore.store/.well-known/mcp/server-card.json)
[![MCP Protocol](https://img.shields.io/badge/MCP-Streamable_HTTP_%2B_stdio-3b82f6?style=flat-square)](https://api.instantcore.store/mcp)
[![Settlement](https://img.shields.io/badge/Settlement-7_Rails_0%25_USDT%2FUSDC-10b981?style=flat-square)](https://instantcore.store/developers/)

**MCP Server v1.0.2 (protocol `2026-07-28`)** and zero-dependency Node 18+ stdio bridge for the **InstantCore** Volume & Partner API (`https://api.instantcore.store/mcp`), providing live access to **760+ digital plans across 150+ brands** (AI, developer tools, cloud, creator suites, VPNs, and digital vouchers).

- **Primary Zero-Install Remote Streamable HTTP (MCP `2026-07-28`)**: `https://api.instantcore.store/mcp` (`"url": "https://api.instantcore.store/mcp"`)
- **Optional Local Stdio Bridge from GitHub**: `npx -y github:InstantCore-Store/instantcore-mcp` (or `git clone https://github.com/InstantCore-Store/instantcore-mcp.git && node ./bin/cli.js`)
- **MCP Registry Identifier**: `store.instantcore/wholesale-marketplace` (`MCP Server v1.0.2`, protocol `2026-07-28`)
- **MCP Discovery & Server Card**: `https://instantcore.store/.well-known/mcp.json` | `https://instantcore.store/.well-known/mcp/server-card.json`
- **Universal Commerce Protocol (v2026-08-25)**: `https://instantcore.store/.well-known/ucp`
- **Live Public CSV Price Sheet**: `GET https://api.instantcore.store/catalog.csv` (RFC-4180 CSV, no auth required)
- **OpenAPI 3.1 Spec (v5.1.0)**: `https://instantcore.store/openapi.json` (also `https://api.instantcore.store/openapi.json`)
- **Storefront & Free Sandbox Keys (`ic_test_`)**: https://instantcore.store/ | https://instantcore.store/developers/
- **Settlement (7 0%-Fee Stablecoin Rails)**: Polygon (default, USDT & USDC), Arbitrum (USDT & USDC), Base (USDC), and BNB Chain BEP-20 (USDT & USDC). Test top-ups start at `$1+` (`POST /v1/b2b/topup`, `polygon_usdt` default; live CEX minimums: Bybit/KuCoin/MEXC `$1`, Binance `$3` Polygon / `$5` BSC, Bitget `$5` BSC, Coinbase `$0.01` Base USDC). Volume tiers: Tier 1 Retail (`$0+`), Tier 1.5 Starter (`$4.90+`), Tier 2 VIP (`$24.75+`), Tier 3 Wholesale (`$99+`).

## Available MCP Tools (7)

| Tool | Auth Required | Description |
| --- | --- | --- |
| `search_catalog` | Optional (Public) | Search 760+ live in-stock SKUs across 150+ brands by keyword, category, `instant_only`, `no_card_only`, or `max_price_usd`. |
| `get_brand_hub` | Optional (Public) | Inspect a brand hub (e.g. `openai_chatgpt`, `capcut`, `spotify`, `google_gemini`, `nordvpn`) with all active SKUs, delivery formats, and tiered USDT/USDC pricing. |
| `compare_usdt_savings` | Optional (Public) | Compare InstantCore 0%-fee multi-chain USDT & USDC prices across T1/T2/T3 tiers against reference US retail benchmarks. |
| `get_quote_and_checkout` | Optional (Public) | Get an exact live quote across T1/T2/T3 tiers for any SKU and quantity (`1..20`), upfront prerequisites, 7-rail Web3/CEX checkout links, and ready-to-call `place_wholesale_order` arguments. |
| `get_account_balance` | Yes (`X-API-Key` / Bearer / `api_key`) | Check unified USD wallet balance (funded via 7-rail USDT & USDC) and active volume tier (or `$1,000.00` simulated T3 balance with `ic_test_`). |
| `place_wholesale_order` | Yes (`X-API-Key` / Bearer / `api_key`) | Place an idempotent automated order (`sku`, `quantity`, `idempotency_key`, optional `target_account`, `allow_assisted`, `acknowledge_card_required`). Zero side effects with `ic_test_`. |
| `get_order_status` | Yes (`X-API-Key` / Bearer / `api_key`) | Fetch live order status and delivered credentials by numeric `order_id` or opaque `IC-` `public_ref`. |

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

- [`examples/n8n-wholesale-fulfillment.json`](./examples/n8n-wholesale-fulfillment.json): Importable n8n workflow querying `GET /catalog`, previewing PerfectPanel `POST /api/v2`, and placing a zero-cost `ic_test_` sandbox order.
- [`examples/python-quickstart.py`](./examples/python-quickstart.py): Zero-dependency Python 3 script solving the 15-bit SHA-256 PoW challenge to mint keys (`POST /v1/b2b/accounts`), reading live `GET /catalog.csv`, and placing an `ic_test_` sandbox order.
- [`examples/typescript-quickstart.ts`](./examples/typescript-quickstart.ts): Zero-dependency TypeScript script invoking Streamable HTTP `/mcp` (`initialize`, `tools/list`, `search_catalog`, and `get_quote_and_checkout`).
- [`examples/chatgpt-custom-gpt-actions.md`](./examples/chatgpt-custom-gpt-actions.md): 1-click OpenAPI 3.1 Custom GPT Actions setup using `https://instantcore.store/openapi.json`.

## Free Sandbox Testing (`ic_test_`)

Mint a free sandbox key (`ic_test_...`) and production key (`ic_live_...`) in under 60 seconds with zero CAPTCHAs at https://instantcore.store/developers/ (or programmatically via `GET https://api.instantcore.store/v1/web/pow-challenge` + `POST https://api.instantcore.store/v1/b2b/accounts`).

All `ic_test_` calls return simulated Tier 3 balances (`$1,000.00`) and test credentials with zero database mutations or charges.

## REST, CSV, Panel & Webhook Endpoints

- **MCP Server v1.0.2 (protocol `2026-07-28`)**: `POST https://api.instantcore.store/mcp` (`"url": "https://api.instantcore.store/mcp"`)
- **Universal Commerce Protocol (`v2026-08-25`)**: `GET https://instantcore.store/.well-known/ucp`
- **Live CSV Feed**: `GET https://api.instantcore.store/catalog.csv` (no auth; columns: `sku,service_id,title,brand,category,delivery_mode,card_required,stock,price_usd,tier2_usd,tier3_usd,warranty_days,delivery_speed`)
- **Live JSON Catalog**: `GET https://api.instantcore.store/catalog` (`?include_assisted=1&no_card_only=1`)
- **OpenAPI 3.1 Spec (`v5.1.0`)**: `GET https://instantcore.store/openapi.json` (direct: `GET https://api.instantcore.store/openapi.json`)
- **PerfectPanel / SMM v2**: `POST https://api.instantcore.store/api/v2` (default `Package` mode; supports `?rate_scale=1000&no_card_only=1` and read-only `key=ic_demo_readonly&action=services`)
- **Bot-T.com Webhook**: `POST https://api.instantcore.store/v1/bott/webhook`
- **SellAuth / SellApp Plain-Text**: `POST https://api.instantcore.store/v1/dynamic/plain`

## Pre-Publish Identity Check (Maintainers)

Before committing or publishing a new release, verify that your local Git author identity uses a clean project identity (such as `InstantCore <hello@instantcore.store>`) rather than a personal global config:

```bash
npm run verify:identity
```

`npm run prepublishOnly` executes both `npm run check` and `npm run verify:identity` automatically.

## License

MIT

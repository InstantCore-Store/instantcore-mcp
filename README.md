# InstantCore Official MCP Server & Wholesale Volume API

[![MCP Streamable HTTP](https://img.shields.io/badge/MCP-Streamable%20HTTP-2563eb)](https://api.instantcore.store/mcp)
[![Storefront](https://img.shields.io/badge/Storefront-instantcore.store-10b981)](https://instantcore.store/)
[![Telegram Bot](https://img.shields.io/badge/Telegram-%40InstantCoreBot-0088cc)](https://t.me/InstantCoreBot)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Official discovery manifest and integration guide for the **InstantCore Store** hosted **Model Context Protocol (MCP)** server (`https://api.instantcore.store/mcp`, Streamable HTTP) and **Wholesale Volume & Partner API** (`/api/v2`, REST v1, and native Bot-T webhook).

Browse **800+ active digital subscriptions, AI credits, developer tools, cloud plans, and VPN keys** across **158 brand hubs** with **0%-fee USDT & USDC settlement across 4 EVM chains** (Polygon, BNB Chain BEP-20, Arbitrum, and Base).

---

## Hosted Remote MCP Endpoint

| Property | Value |
| :--- | :--- |
| **Streamable HTTP URL** | `https://api.instantcore.store/mcp` |
| **Transport** | `streamable-http` (JSON-RPC 2.0) |
| **Official Server Manifest** | `https://instantcore.store/server.json` |
| **Discovery Manifest** | `https://instantcore.store/.well-known/mcp.json` |
| **OpenAPI 3.1 Spec** | `https://api.instantcore.store/openapi.json` |
| **Authentication** | Optional for discovery tools; `X-API-Key` (`ic_test_` sandbox or `ic_live_` funded) for balance & order tools |

### Available MCP Tools (6)

- **`search_catalog`** *(No Auth Required)*: Search 800+ live digital plans, AI tools, cloud subscriptions, and VPN keys with real-time availability and pricing.
- **`get_brand_hub`** *(No Auth Required)*: Retrieve full plan matrices, conditional protection windows, and delivery formats for any of the 158 brand hubs.
- **`compare_usdt_savings`** *(No Auth Required)*: Compare live 0%-fee USDT/USDC pricing against standard retail pricing.
- **`get_account_balance`** *(`X-API-Key` Required)*: Inspect available USDT/USDC balance and Volume/Partner tier (`T1` Retail, `T2` VIP at `$25`, `T3` Wholesale at `$100`).
- **`place_wholesale_order`** *(`X-API-Key` Required)*: Place automated single or batch orders (`qty: 1..20`) in `ic_test_` sandbox or `ic_live_` production mode.
- **`get_order_status`** *(`X-API-Key` Required)*: Poll automated delivery status and retrieve delivered digital credentials or invite confirmations.

---

## Ready-to-Paste MCP Client Configs

### Claude Desktop / Cursor / Windsurf / Antigravity IDE

Add the hosted Streamable HTTP server to your client configuration (`claude_desktop_config.json`, `.cursor/mcp.json`, `~/.codeium/windsurf/mcp_config.json`, or Antigravity `mcp_config.json`):

```json
{
  "mcpServers": {
    "instantcore": {
      "type": "streamable-http",
      "url": "https://api.instantcore.store/mcp"
    }
  }
}
```

### With Optional API Key (For Sandbox `ic_test_` or Funded `ic_live_` Orders)

```json
{
  "mcpServers": {
    "instantcore": {
      "type": "streamable-http",
      "url": "https://api.instantcore.store/mcp",
      "headers": {
        "X-API-Key": "ic_test_your_sandbox_or_live_key"
      }
    }
  }
}
```

---

## 4-Step `$5` B2B & Volume Quickstart

Get started with automated fulfillment in under 60 seconds with zero CAPTCHAs and zero checkout fees:

1. **Mint Free Sandbox & Live API Keys (Self-Serve PoW):**
   Fetch a lightweight 15-bit SHA-256 challenge at `GET https://api.instantcore.store/v1/web/pow-challenge`, then submit the solved nonce to `POST https://api.instantcore.store/v1/b2b/accounts` to receive both an `ic_test_` sandbox key and an `ic_live_` production key.
2. **Verify End-to-End Flow in Sandbox (`ic_test_`):**
   Test `search_catalog`, `place_wholesale_order`, and `get_order_status` over MCP or REST (`https://api.instantcore.store/order`) at `$0` cost using your `ic_test_` key.
3. **Fund `$5+` via 0%-Fee USDT or USDC:**
   Top up your balance across **4 EVM chains** (7 accepted rails): **Polygon**, **BNB Chain (BEP-20)**, **Arbitrum**, or **Base**. Exact USD shown equals exact USDT/USDC settled (`0%` checkout fee).
4. **Connect Your Preferred Protocol:**
   - **MCP (AI Agents):** `POST https://api.instantcore.store/mcp`
   - **REST v1:** `GET /catalog`, `GET /balance`, `POST /order`, `GET /order/{order_id}`, `GET /orders/stream` (SSE)
   - **Panel `/api/v2` (PerfectPanel / SocPanel compatible):** `POST https://api.instantcore.store/api/v2` (`services`, `balance`, `add`, `status`; read-only catalog preview with `key=ic_demo_readonly&action=services`)
   - **Native Bot-T.com Webhook:** `POST https://api.instantcore.store/v1/bott/webhook`
   - **Dynamic Plain-Text Delivery (SellAuth / SellApp / Sellhub):** `GET/POST https://api.instantcore.store/v1/dynamic/plain`

Full developer documentation: [https://instantcore.store/developers/](https://instantcore.store/developers/)

---

## Settlement & Multi-Chain Support

InstantCore accepts **USDT** and **USDC** across **4 EVM networks** with **0% checkout fee**:

- **Polygon** (USDT / USDC)
- **BNB Chain BEP-20** (USDT / USDC)
- **Arbitrum** (USDT / USDC)
- **Base** (USDC)

Volume discount tiers unlock automatically based on cumulative spend: **T1 Retail** (`$0+`), **T2 VIP** (`$25+`), and **T3 Wholesale** (`$100+`).

---

## Storefront (7 Locales) & Telegram

- **English:** [https://instantcore.store/](https://instantcore.store/)
- **Spanish (Espanol):** [https://instantcore.store/es/](https://instantcore.store/es/)
- **Russian (Русский):** [https://instantcore.store/ru/](https://instantcore.store/ru/)
- **Arabic (العربية):** [https://instantcore.store/ar/](https://instantcore.store/ar/)
- **Turkish (Turkce):** [https://instantcore.store/tr/](https://instantcore.store/tr/)
- **Portuguese (Portugues):** [https://instantcore.store/pt/](https://instantcore.store/pt/)
- **Indonesian (Bahasa Indonesia):** [https://instantcore.store/id/](https://instantcore.store/id/)
- **Telegram Checkout Bot:** [@InstantCoreBot](https://t.me/InstantCoreBot)
- **Official Channel:** [@InstantCore](https://t.me/InstantCore)
- **Contact:** `hello@instantcore.store`

---

## Manifest Files in This Repository

- [`server.json`](server.json): Official MCP Registry server descriptor (`https://instantcore.store/server.json`).
- [`.well-known/mcp.json`](.well-known/mcp.json): Machine-readable storefront, MCP, REST v1, `/api/v2`, and Bot-T endpoint specification.
- [`LICENSE`](LICENSE): MIT License.

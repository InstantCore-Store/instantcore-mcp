# ChatGPT Custom GPT Actions: 1-Click OpenAPI 3.1 Setup

Connect a Custom GPT directly to the **InstantCore** Volume & Partner API (`760+` digital plans across `150+` brands, `7` 0%-fee multi-chain USDT & USDC settlement rails) in under 2 minutes with zero glue code.

## 1. Import the Live OpenAPI 3.1 Schema

1. Open [ChatGPT -> Explore GPTs -> Create](https://chatgpt.com/gpts/editor) and select the **Configure** tab.
2. Scroll to **Actions** and click **Create new action**.
3. Click **Import from URL** and paste:

```text
https://instantcore.store/openapi.json
```

*(Mirrored directly at `https://api.instantcore.store/openapi.json`.)*

4. Click **Import**. ChatGPT automatically loads the typed operations for live catalog search (`GET /catalog`), balance lookup (`GET /me`), idempotent ordering (`POST /order`), order status (`GET /order/{orderId}`), and self-serve PoW endpoints.

## 2. Configure Authentication (`X-API-Key`)

1. Mint a free sandbox key (`ic_test_...`, `$1,000.00` simulated Tier 3 balance, zero charges) and live key (`ic_live_...`) at:
   - https://instantcore.store/developers/
2. In the Custom GPT Action panel, click **Authentication** and select:
   - **Authentication Type**: `API Key`
   - **Auth Type**: `Custom`
   - **Custom Header Name**: `X-API-Key`
   - **API Key**: paste your `ic_test_...` sandbox key (or funded `ic_live_...` key for production)
3. Set **Privacy Policy** to:

```text
https://instantcore.store/legal/
```

## 3. Recommended Custom GPT System Instructions

Paste the following into the **Instructions** box so your GPT discloses prerequisites and settlement rails clearly:

```text
You are an InstantCore digital catalog assistant backed by the InstantCore OpenAPI 3.1 actions.
- Always call GET /catalog to verify live stock, delivery speed, card requirements, and tiered USD (USDT/USDC) prices before quoting a SKU.
- Never guess stock or prices from memory.
- Disclose any upfront prerequisite (such as card_requirement=card_required, target_email needed for invites, or third-party relay base_url + api_key for API credit SKUs) before placing an order.
- Settlement uses 7 0%-fee stablecoin rails (Polygon USDT/USDC default, Arbitrum USDT/USDC, Base USDC, BNB Chain BEP-20 USDT/USDC) with $1+ test top-ups.
- Always confirm SKU, quantity, and unit price with the user before invoking POST /order, and include a unique Idempotency-Key header.
```

## 4. Test Prompts Inside ChatGPT

Try these prompts immediately in the Custom GPT **Preview** pane:

1. **Catalog discovery**:
   > "Search the InstantCore catalog for in-stock AI coding and design plans with no payment card required, and show Tier 1 vs Tier 3 wholesale prices."
2. **Wallet check (`ic_test_`)**:
   > "Check my InstantCore account balance and current volume tier."
3. **End-to-end sandbox order (`ic_test_`)**:
   > "Place a sandbox test order for 1 unit of `chatgpt-plus-1m` and show the returned order ID and test credentials."

## Going Live

When ready for production orders:
1. Replace your Action API key with your `ic_live_...` key.
2. Fund your unified USD balance with `$1+` via **Polygon USDT/USDC** (recommended), **Arbitrum USDT/USDC**, **Base USDC**, or **BNB Chain BEP-20 USDT/USDC** at `https://instantcore.store/developers/` (0% deposit fee; automatic Tier 1 Retail at `$0+`, Tier 1.5 Starter at `$4.90+`, Tier 2 VIP at `$24.75+`, and Tier 3 Wholesale at `$99+`).

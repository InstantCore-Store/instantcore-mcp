#!/usr/bin/env python3
"""
InstantCore Volume & Partner API - Zero-Dependency Python Quickstart

Demonstrates the complete self-serve onboarding and sandbox fulfillment loop:
  1. Fetch a 15-bit HMAC Proof-of-Work challenge (GET /v1/web/pow-challenge),
     solve SHA-256("{challenge}:{nonce}") locally, and mint free ic_test_ +
     ic_live_ keys via POST /v1/b2b/accounts (skipped if INSTANTCORE_API_KEY is set).
  2. Download the live RFC-4180 price sheet from GET /catalog.csv and pick an
     in-stock instant/automated no-card SKU.
  3. Place an idempotent sandbox order via POST /order using the ic_test_ key
     ($1,000 simulated Tier 3 balance, zero charges) and check GET /order/{id}.

Run:
  python3 examples/python-quickstart.py
  INSTANTCORE_API_KEY=ic_test_... python3 examples/python-quickstart.py
"""

from __future__ import annotations

import csv
import hashlib
import io
import json
import os
import sys
import urllib.error
import urllib.request
import uuid

API_BASE = os.environ.get("INSTANTCORE_API_BASE", "https://api.instantcore.store").rstrip("/")


def http_request(
    method: str,
    url: str,
    *,
    headers: dict[str, str] | None = None,
    json_body: dict | None = None,
    timeout: int = 30,
) -> tuple[int, str]:
    req_headers = {"Accept": "application/json", "User-Agent": "instantcore-python-quickstart/1.0"}
    if headers:
        req_headers.update(headers)
    data = None
    if json_body is not None:
        data = json.dumps(json_body).encode("utf-8")
        req_headers["Content-Type"] = "application/json"

    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read().decode("utf-8")
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        return exc.code, body


def has_leading_zero_bits(digest: bytes, zero_bits: int) -> bool:
    remaining = zero_bits
    for byte in digest:
        if remaining <= 0:
            return True
        if remaining >= 8:
            if byte != 0:
                return False
            remaining -= 8
        else:
            mask = (0xFF << (8 - remaining)) & 0xFF
            return (byte & mask) == 0
    return remaining <= 0


def solve_pow(challenge: str, difficulty: int) -> str:
    nonce = 0
    while True:
        candidate = str(nonce)
        digest = hashlib.sha256(f"{challenge}:{candidate}".encode("utf-8")).digest()
        if has_leading_zero_bits(digest, difficulty):
            return candidate
        nonce += 1


def mint_sandbox_key() -> tuple[str, str]:
    print(f"[1/4] Fetching PoW challenge from {API_BASE}/v1/web/pow-challenge ...")
    status, raw = http_request("GET", f"{API_BASE}/v1/web/pow-challenge")
    if status != 200:
        raise RuntimeError(f"PoW challenge failed (HTTP {status}): {raw}")
    pow_data = json.loads(raw)
    challenge = pow_data["challenge"]
    difficulty = int(pow_data.get("difficulty", 15))
    expires_at = int(pow_data["expires_at"])
    sig = pow_data["sig"]

    print(f"      Solving {difficulty}-bit SHA-256 challenge locally ...")
    nonce = solve_pow(challenge, difficulty)

    status, raw = http_request(
        "POST",
        f"{API_BASE}/v1/b2b/accounts",
        json_body={
            "pow": {
                "challenge": challenge,
                "difficulty": difficulty,
                "expires_at": expires_at,
                "sig": sig,
                "nonce": nonce,
            }
        },
    )
    if status != 200:
        raise RuntimeError(f"Vault provisioning failed (HTTP {status}): {raw}")

    vault = json.loads(raw)
    test_key = vault["test_key"]
    live_key = vault["live_key"]
    print(f"      Minted vault {vault.get('account_id')}: test_key={test_key[:16]}... live_key={live_key[:16]}...")
    return test_key, live_key


def fetch_catalog_csv_sku() -> dict[str, str]:
    print(f"[2/4] Downloading live price sheet from {API_BASE}/catalog.csv ...")
    status, raw = http_request("GET", f"{API_BASE}/catalog.csv", headers={"Accept": "text/csv"})
    if status != 200:
        raise RuntimeError(f"GET /catalog.csv failed (HTTP {status}): {raw[:200]}")

    rows = list(csv.DictReader(io.StringIO(raw)))
    print(f"      Loaded {len(rows)} rows from /catalog.csv")

    for row in rows:
        stock = int(float(row.get("stock") or 0))
        card_req = str(row.get("card_required", "false")).strip().lower() == "true"
        delivery_mode = str(row.get("delivery_mode", "")).strip().lower()
        if stock > 0 and not card_req and delivery_mode != "email_invite":
            print(
                f"      Selected SKU: {row['sku']} | T1=${row['price_usd']} "
                f"| T3=${row['tier3_usd']} | stock={row['stock']}"
            )
            return row

    raise RuntimeError("No eligible in-stock no-card SKU found in /catalog.csv")


def place_sandbox_order(api_key: str, sku: str) -> dict:
    idem_key = f"py-quickstart-{uuid.uuid4().hex[:12]}"
    print(f"[3/4] Placing ic_test_ sandbox order for {sku} (Idempotency-Key={idem_key}) ...")
    status, raw = http_request(
        "POST",
        f"{API_BASE}/order",
        headers={
            "X-API-Key": api_key,
            "Idempotency-Key": idem_key,
        },
        json_body={"sku": sku, "qty": 1},
    )
    if status not in (200, 201, 202):
        raise RuntimeError(f"POST /order failed (HTTP {status}): {raw}")
    order = json.loads(raw)
    print(f"      Order response: {json.dumps(order, indent=2)}")
    return order


def check_order_status(api_key: str, order_ref: str | int) -> None:
    print(f"[4/4] Checking GET {API_BASE}/order/{order_ref} ...")
    status, raw = http_request(
        "GET",
        f"{API_BASE}/order/{order_ref}",
        headers={"X-API-Key": api_key},
    )
    print(f"      Status HTTP {status}: {raw}")


def main() -> int:
    api_key = os.environ.get("INSTANTCORE_API_KEY", "").strip()
    if api_key:
        print(f"[1/4] Using INSTANTCORE_API_KEY from environment ({api_key[:16]}...)")
    else:
        api_key, _live_key = mint_sandbox_key()

    if not api_key.startswith("ic_test_"):
        print("Safety check: pass an ic_test_ sandbox key for this quickstart to avoid live charges.")
        return 1

    row = fetch_catalog_csv_sku()
    order = place_sandbox_order(api_key, row["sku"])
    order_ref = order.get("order_id") or order.get("public_ref")
    if order_ref:
        check_order_status(api_key, order_ref)
    print("Done! Fund your ic_live_ key with $1+ 0%-fee Polygon/Arbitrum/Base/BNB Chain USDT or USDC to go live.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

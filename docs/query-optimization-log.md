# Query Optimization Log

> This document tracks slow queries identified in production/staging, their root cause, and the optimized replacement query. Use this as a reference when explaining performance fixes to the team.

---

## 1. Earnings Calendar — Stock List Fetch

**Service:** `apps/backend/src/app/features/earnings/earnings.service.ts`  
**Method:** `getPortfolioStockDetailsByTicker(userId, role)`  
**Date Fixed:** 2026-06-18  
**Environment Impact:** Production (136 EF stocks, ~27s load time)

---

### Problem

The earnings calendar page was taking **~27 seconds** just to load the list of stocks before even hitting the FMP API for earnings data.

**Root cause:** The query was reading from `semantic_db.vw_portfolio_stocks_details`, which is a heavy view that joins `stocks_price_data` (85M+ rows), portfolio valuations, and other aggregations — none of which are needed for the earnings calendar. We only needed basic stock identifiers (`stock_id`, `ticker`, `company_name`, `country_name`, `canonical_ticker`).

---

### Slow Query (Old — ~27s)

```sql
SELECT DISTINCT ON (v.ticker)
  v.stock_id,
  v.ticker,
  v.company_name,
  v.country_name,
  v.country_name_display,
  v.canonical_ticker
FROM semantic_db.vw_portfolio_stocks_details v
JOIN ingest_db.portfolio p
  ON p.portfolio_id = v.portfolio_id
WHERE (p.user_id = 3 OR p.portfolio_id = 4)
  AND v.ticker IS NOT NULL
  AND (v.action IS NULL OR LOWER(v.action) != 'delete')
ORDER BY v.ticker, v.stock_id, v.last_updated DESC NULLS LAST, v.price_date DESC NULLS LAST;
```

**Why it was slow:**
- `vw_portfolio_stocks_details` internally joins `stocks_price_data` (85M+ rows) for `price_date` and `last_updated`
- The `ORDER BY v.last_updated DESC, v.price_date DESC` forced a full sort over all price history rows
- The `JOIN ingest_db.portfolio` was redundant — the view already had `user_id` directly
- All price/valuation columns were computed but thrown away — only identifiers were used

---

### Optimized Query (New — ~5s)

```sql
SELECT DISTINCT ON (s.ticker)
  ps.stock_id,
  s.ticker,
  s.company_name,
  s.country_name,
  s.country_name_display,
  s.canonical_ticker
FROM ingest_db.portfolio p
JOIN ingest_db.portfolio_stocks ps
  ON ps.portfolio_id = p.portfolio_id
JOIN ingest_db.stocks s
  ON s.stock_id = ps.stock_id
WHERE (p.user_id = 3 OR p.portfolio_id = 4)   -- replace 3 with actual userId
  AND s.ticker IS NOT NULL
  AND (ps.action IS NULL OR LOWER(ps.action) != 'delete')
ORDER BY s.ticker, ps.stock_id;
```

**Why it is faster:**
- Queries only 3 lightweight base tables: `portfolio`, `portfolio_stocks`, `stocks`
- No price data join — avoids the 85M row `stocks_price_data` scan entirely
- Simple `ORDER BY s.ticker, ps.stock_id` — no expensive price-date sort
- All needed columns (`country_name_display`, `canonical_ticker`) exist directly on `ingest_db.stocks`

---

### Performance Comparison

| | Old Query | New Query |
|---|---|---|
| **Source** | `semantic_db.vw_portfolio_stocks_details` (heavy view) | `ingest_db.portfolio` + `portfolio_stocks` + `stocks` (base tables) |
| **Rows scanned** | 85M+ (price data included) | ~136 portfolio stocks |
| **Execution time** | ~27 seconds | ~5 seconds |
| **Redundant JOIN** | `JOIN ingest_db.portfolio` (view already had `user_id`) | Removed |
| **ORDER BY** | `last_updated DESC, price_date DESC` (price history sort) | `s.ticker, ps.stock_id` (lightweight) |

---

### Overall Earnings Calendar Load Time After Fix

| Step | Before | After |
|---|---|---|
| DB: fetch stock list | ~27s | ~5s |
| FMP: batch profile fetch (100 symbols/req) | ~36s (sequential, 1 per request) | ~3s (parallel batches) |
| **Total** | **~60s+** | **~8s** ✅ |

> **Note:** The FMP batch optimization was done separately — `getCompanyProfilesBySymbol` was changed from 1-symbol-per-request to batched parallel requests (100 symbols per call, 4 concurrent batches).

---

### Scalability

| Stock count | DB query | FMP batches | Total |
|---|---|---|---|
| 136 stocks | ~5s | 2 parallel calls | ~8s |
| 500 stocks | ~6s | 5 parallel calls | ~9s |
| 1000 stocks | ~7s | 10 parallel calls | ~10s |

---

### Related Files

- [`earnings.service.ts`](../apps/backend/src/app/features/earnings/earnings.service.ts) — `getPortfolioStockDetailsByTicker()`, `getCompanyProfilesBySymbol()`
- `ingest_db.portfolio` — user → portfolio mapping
- `ingest_db.portfolio_stocks` — portfolio → stock mapping with action status
- `ingest_db.stocks` — base stock metadata (ticker, canonical_ticker, country_name_display, etc.)
- `semantic_db.vw_portfolio_stocks_details` — heavy view (avoid for identifier-only lookups)

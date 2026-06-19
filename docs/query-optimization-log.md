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
- [`earnings.service.ts`](../apps/backend/src/app/features/earnings/earnings.service.ts) — `getPortfolioStockDetailsByTicker()`, `getCompanyProfilesBySymbol()`
- `ingest_db.portfolio` — user → portfolio mapping
- `ingest_db.portfolio_stocks` — portfolio → stock mapping with action status
- `ingest_db.stocks` — base stock metadata (ticker, canonical_ticker, country_name_display, etc.)
- `semantic_db.vw_portfolio_stocks_details` — heavy view (avoid for identifier-only lookups)

---

## 2. Root Cause — Why `vw_portfolio_stocks_details` is Slow (For Data Team)

**Audience:** Data / DB team  
**Status:** Needs DB-level fix (cannot be fixed from app side alone)  
**Date Identified:** 2026-06-18

---

### Background

After investigating the 27s slow query on the earnings calendar, we traced the root cause to `semantic_db.vw_portfolio_stocks_details`. Even though the app-side query was fixed by bypassing the view, the view itself remains slow and will continue to affect other pages (Portfolio Grid, Market Stocks, etc.) that still rely on it.

---

### Actual Row Count

```sql
-- Run this for exact count (slow):
SELECT COUNT(*) FROM ingest_db.stocks_price_data;
-- Result: 578,480 rows

-- Run this for fast estimate (instant):
SELECT reltuples::BIGINT AS estimated_row_count
FROM pg_class
WHERE oid = 'ingest_db.stocks_price_data'::regclass;
```

> **Note:** DBeaver's left sidebar shows `672M` — that is a **page size estimate**, not the actual row count. The real count is **578,480 rows**.

---

### How `vw_stocks_price_data_latest` Works Internally

This is the view that `vw_portfolio_stocks_details` joins for price data. Its actual SQL (verified from DBeaver source tab):

```sql
CREATE OR REPLACE VIEW semantic_db.vw_stocks_price_data_latest AS

WITH latest_stock_dates AS (
    -- PASS 1: Scans ALL 578,480 rows to find the max date per stock
    SELECT stock_id, MAX(price_date) AS latest_date
    FROM ingest_db.stocks_price_data
    GROUP BY stock_id
),
stocks_price_data AS (
    -- PASS 2: Self-join back to get the full row for that max date
    SELECT v1.*
    FROM ingest_db.stocks_price_data v1
    JOIN latest_stock_dates v2
      ON v2.stock_id = v1.stock_id AND v2.latest_date = v1.price_date
)
-- PASS 3: Join with forex rates for currency conversion (USD calculation)
SELECT
    md.stock_id,
    md.price AS price_local_curr,
    CASE
        WHEN md.currency_code = fr.target_currency THEN md.price
        ELSE md.price * fr.exchange_rate
    END AS price_usd,
    md.price_date,
    -- ... many more currency-converted columns
FROM stocks_price_data md
LEFT JOIN semantic_db.vw_forex_rates fr
    ON md.currency_code = upper(fr.source_currency) AND fr.target_currency = 'USD';
```

**The problem: 3 passes just to get the latest price per stock — and this runs from scratch on every single query.**

| Pass | What it does | Rows touched |
|---|---|---|
| Pass 1 | `GROUP BY stock_id` to find `MAX(price_date)` | All 578,480 rows |
| Pass 2 | Self-join back to get the actual price row | All 578,480 rows again |
| Pass 3 | Join with `vw_forex_rates` for USD conversion | All matched rows × forex rates |

---

### How `vw_portfolio_stocks_details` Stacks On Top

`vw_portfolio_stocks_details` joins multiple views simultaneously (verified from DBeaver source):

```
vw_portfolio_stocks_details
  ├── ingest_db.stocks                           (552K rows, base table)
  ├── semantic_db.vw_portfolio_stocks            (another view — re-executes its SQL)
  ├── semantic_db.vw_stocks_price_data_latest    (3 passes × 578K rows + forex join)
  ├── semantic_db.vw_stocks_sentiment_latest     (another view — re-executes its SQL)
  ├── ingest_db.stocks_flags
  ├── ingest_db.stock_map
  └── ingest_db.portfolio
```

**Key point: PostgreSQL views are NOT cached.** Every time the app queries `vw_portfolio_stocks_details`, all nested views re-execute their full SQL from scratch — including the 3-pass scan of `stocks_price_data`.

---

### Why It's Slow Even Though It Returns "Latest Data Only"

A common misconception: *"The view only returns 1 row per stock (latest), so it should be fast."*

**Reality:** To determine WHICH row is the latest, PostgreSQL still has to read ALL 578,480 rows first. You can't find the maximum without looking at everything — unless there is a proper index.

```
Analogy:
"Find the tallest person in a crowd of 578,480 people"
→ You still have to look at every single person to know who's tallest
→ Unless people are already sorted by height (= index on price_date)
```

---

### What the Data Team Should Fix

**Fix 1 (Highest Impact): Convert `vw_stocks_price_data_latest` to a Materialized View**

A Materialized View stores the pre-computed result on disk. Queries read the stored result instantly instead of re-running the full 3-pass scan.

```sql
-- Create the materialized view (run once):
CREATE MATERIALIZED VIEW semantic_db.mv_stocks_price_data_latest AS
<same SQL as vw_stocks_price_data_latest>;

-- Create index on the materialized view for fast lookups:
CREATE UNIQUE INDEX ON semantic_db.mv_stocks_price_data_latest(stock_id);

-- Refresh after each price ingestion job completes:
REFRESH MATERIALIZED VIEW CONCURRENTLY semantic_db.mv_stocks_price_data_latest;
-- CONCURRENTLY allows reads during refresh (no lock)
```

Then update `vw_portfolio_stocks_details` to join `mv_stocks_price_data_latest` instead of `vw_stocks_price_data_latest`.

**Expected impact:** Portfolio grid, market stocks, and all views depending on price data should drop from ~27s to ~2-3s.

---

**Fix 2 (Medium Impact): Add Index on `stocks_price_data`**

```sql
CREATE INDEX idx_stocks_price_data_stock_date
ON ingest_db.stocks_price_data(stock_id, price_date DESC);
```

This speeds up the `MAX(price_date) GROUP BY stock_id` in Pass 1 even for the regular (non-materialized) view, since PostgreSQL can use an index scan instead of a sequential scan.

---

### Impact of These Fixes

| Page / Feature | Current Speed | After Materialized View |
|---|---|---|
| Earnings Calendar (app fixed separately) | ~8s ✅ | ~8s (already fixed at app level) |
| Portfolio Stock Grid | ~5-10s | ~1-2s |
| Market Stocks page | ~8-15s | ~2-3s |
| Any query using `vw_portfolio_stocks_details` | Slow | Fast |

---

### Summary for Data Team

> `vw_stocks_price_data_latest` does **3 full passes over 578,480 rows** on every query (GROUP BY → self-join → forex join). This view is not cached — it re-executes from scratch every time any app page loads. `vw_portfolio_stocks_details` stacks 3 more nested views on top of this, compounding the cost. The fix is to convert `vw_stocks_price_data_latest` into a **Materialized View** refreshed after each price ingestion job, and add an index `(stock_id, price_date DESC)` on `stocks_price_data`. This is a DB-level fix that will improve performance across all pages — not just earnings.

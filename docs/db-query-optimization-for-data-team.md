# DB Query Optimization — Before & After
> **Purpose:** Reference document for the data team explaining what queries were changed, why, and the key bottlenecks identified.
>
> **Date:** 2026-06-22
> **Author:** Backend team

---

## Summary of the Problem

The UI stocks grid (Portfolio tab + Market tab) was loading in **6–25 seconds**. The root cause was identified through `EXPLAIN ANALYZE` output:

1. `vw_portfolio_stocks_details` — a heavy view that joins multiple tables including per-user scoping, forex conversion, and sentiment analysis all in one pass.
2. Inside `vw_stocks_details` — a **sequential scan on `forex_rates` (23,629 rows) was running once per stock** (120 stocks × 23ms = ~2.8 seconds wasted).
3. `DISTINCT ON` approach over a full cross-join was producing N × M rows before sorting.

---

## Key Views Involved

| View | Schema | Description |
|------|--------|-------------|
| `vw_portfolio_stocks_details` | `semantic_db` | Heavy view — combines portfolio membership, user scoping, price data, sentiment, forex conversion |
| `vw_portfolio_stocks` | `semantic_db` | Lightweight — just `portfolio_id, stock_id, quantity, action, priority, last_updated` |
| `vw_stocks_details` | `semantic_db` | Price/market/sentiment data per stock. Contains internal forex + sentiment joins |
| `vw_portfolio` | `semantic_db` | Portfolio metadata — `portfolio_id, user_id, portfolio_name` |

---

## 🔴 Data Team Action Required

### 1. Missing Index on `forex_rates`

From `EXPLAIN ANALYZE`:
```
Seq Scan on forex_rates (rows=23629) (actual time=0.006..23.876 loops=120)
Filter: ((target_currency)::text = 'USD'::text)
```

The `vw_stocks_details` view does a forex currency conversion JOIN that hits `forex_rates` with a **sequential scan of 23,629 rows for every single stock**. With 120 stocks in a portfolio, this adds ~2.8 seconds on every page load.

**Fix: Create this index:**
```sql
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_forex_rates_currency_pair
ON ingest_db.forex_rates (source_currency, target_currency);
```

### 2. `vw_stocks_details` Internal Complexity

The LATERAL join in the new query runs once per stock (`loops=120`) and each call takes ~16ms due to:
- Forex conversion join (see above)
- `stocks_sentiment_analysis` partitioned table scan with `MERGE APPEND` across partitions

Please review if `vw_stocks_details` can be simplified or if the forex/sentiment data can be pre-aggregated into a materialized view or cached layer.

---

## Before & After Queries

### 1. Portfolio Mode — Stocks Grid (`getPortfolioStocksDetails`)

#### 🔴 BEFORE (using `vw_portfolio_stocks_details`)

```sql
SELECT *
FROM semantic_db.vw_portfolio_stocks_details v
WHERE v.portfolio_id = 4
  AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
ORDER BY COALESCE(v.priority, 0) DESC, v.last_updated DESC NULLS LAST, v.stock_id DESC
LIMIT 51 OFFSET 0;
```

**Problem:** `vw_portfolio_stocks_details` is a wide view that internally joins user scoping, all price data, all sentiment data, forex conversion, and flags in one pass. For 136 stocks it was scanning all matching rows before returning paginated results.

---

#### 🟢 AFTER (using `vw_portfolio_stocks` JOIN LATERAL `vw_stocks_details`)

```sql
SELECT
  ps.portfolio_id,
  sd.stock_id,
  sd.ticker,
  sd.company_name,
  sd.sector,
  sd.country_name,
  sd.country_name_display,
  sd.canonical_ticker,
  sd.local_currency,
  sd.last_price_local_curr,
  sd.last_price_usd,
  sd.day_price_change_local_curr,
  sd.day_price_change_pct,
  sd.volume_30d,
  sd.sentiment_score,
  sd.sentiment_label,
  sd.sentiment_reasons,
  sd.flag_type,
  sd.price_date,
  sd.yfinance_closing_price,
  sd.yfinance_close_price_change_pct,
  sd.yfinance_close_price_change,
  ps.quantity,
  ps.action,
  ps.priority,
  ps.last_updated,
  (ps.quantity * sd.last_price_local_curr) AS value_local_curr,
  (ps.quantity * sd.last_price_usd)        AS value_usd,
  NULL::int  AS user_id,
  NULL::text AS catalog_id
FROM semantic_db.vw_portfolio_stocks ps
JOIN LATERAL (
  SELECT *
  FROM semantic_db.vw_stocks_details sd_inner
  WHERE sd_inner.stock_id = ps.stock_id
  ORDER BY sd_inner.price_date DESC NULLS LAST
  LIMIT 1
) sd ON true
WHERE ps.portfolio_id = 4
  AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
ORDER BY COALESCE(ps.priority, 0) DESC, ps.last_updated DESC NULLS LAST, ps.stock_id DESC
LIMIT 51 OFFSET 0;
```

**Why:** LATERAL fetches exactly 1 price row per stock instead of joining all rows and then deduplicating. Columns trimmed to only what the grid renders.

---

### 2. Market Mode — Stocks Grid (`getUserDefaultPortfolioStocksDetails`)

#### 🔴 BEFORE (using `vw_portfolio_stocks_details` with DISTINCT ON)

```sql
SELECT * FROM (
  SELECT DISTINCT ON (v.stock_id)
    v.*
  FROM semantic_db.vw_portfolio_stocks_details v
  WHERE (v.user_id = 3 OR v.portfolio_id = 4)
    AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
  ORDER BY v.stock_id, v.last_updated DESC NULLS LAST
) t
ORDER BY COALESCE(t.priority, 0) DESC, t.last_updated DESC NULLS LAST, t.stock_id DESC
LIMIT 51 OFFSET 0;
```

**Problem:** Same as portfolio mode but filters by `user_id` OR `portfolio_id = 4`. The `vw_portfolio_stocks_details` has user_id baked in via a complex join, making it extremely heavy for multi-portfolio users.

---

#### 🟢 AFTER (using `vw_portfolio` + `vw_portfolio_stocks` JOIN LATERAL `vw_stocks_details`)

```sql
SELECT
  p.portfolio_id,
  p.user_id,
  sd.stock_id,
  sd.ticker,
  sd.company_name,
  sd.sector,
  sd.country_name,
  sd.country_name_display,
  sd.canonical_ticker,
  sd.local_currency,
  sd.last_price_local_curr,
  sd.last_price_usd,
  sd.day_price_change_local_curr,
  sd.day_price_change_pct,
  sd.volume_30d,
  sd.sentiment_score,
  sd.sentiment_label,
  sd.sentiment_reasons,
  sd.flag_type,
  sd.price_date,
  sd.yfinance_closing_price,
  sd.yfinance_close_price_change_pct,
  sd.yfinance_close_price_change,
  ps.quantity,
  ps.action,
  ps.priority,
  ps.last_updated,
  (ps.quantity * sd.last_price_local_curr) AS value_local_curr,
  (ps.quantity * sd.last_price_usd)        AS value_usd,
  NULL::text AS catalog_id
FROM semantic_db.vw_portfolio p
JOIN semantic_db.vw_portfolio_stocks ps
  ON ps.portfolio_id = p.portfolio_id
JOIN LATERAL (
  SELECT *
  FROM semantic_db.vw_stocks_details sd_inner
  WHERE sd_inner.stock_id = ps.stock_id
  ORDER BY sd_inner.price_date DESC NULLS LAST
  LIMIT 1
) sd ON true
WHERE (p.user_id = 3 OR ps.portfolio_id = 4)
  AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
ORDER BY COALESCE(ps.priority, 0) DESC, ps.last_updated DESC NULLS LAST, ps.stock_id DESC
LIMIT 51 OFFSET 0;
```

---

### 3. Sector Allocation CTE (`getSectorWiseUserStocksAllocation` / `getSectorWisePortfolioStocksAllocation`)

#### 🔴 BEFORE — CTE using `vw_portfolio_stocks_details`

```sql
WITH user_portfolios AS (
  SELECT DISTINCT v.portfolio_id
  FROM semantic_db.vw_portfolio_stocks_details v
  WHERE (v.user_id = 3 OR v.portfolio_id = 4)
    AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
),
...
```

#### 🟢 AFTER — CTE using lightweight join

```sql
WITH user_portfolios AS (
  SELECT DISTINCT ps.portfolio_id
  FROM semantic_db.vw_portfolio p
  JOIN semantic_db.vw_portfolio_stocks ps ON ps.portfolio_id = p.portfolio_id
  JOIN semantic_db.vw_stocks_details sd   ON sd.stock_id = ps.stock_id
  WHERE (p.user_id = 3 OR ps.portfolio_id = 4)
    AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
),
sector_vals AS (
  SELECT
    v.sector,
    SUM(v.allocation_value_local_curr) AS value_local_curr,
    SUM(v.allocation_value_usd)        AS value_usd
  FROM semantic_db.vw_sectorwise_portfolio_stocks_allocation v
  JOIN user_portfolios up ON v.portfolio_id = up.portfolio_id
  GROUP BY v.sector
),
total AS (
  SELECT SUM(value_local_curr) AS total_val FROM sector_vals
)
SELECT
  sv.sector,
  sv.value_local_curr AS allocation_value_local_curr,
  sv.value_local_curr AS allocation_value_usd,
  CASE WHEN (SELECT total_val FROM total) > 0
    THEN ROUND((sv.value_local_curr / (SELECT total_val FROM total)) * 100, 2)
    ELSE 0
  END AS allocation_pct
FROM sector_vals sv
ORDER BY allocation_pct DESC;
```

---

### 4. Benchmark Drawdown CTE (`getUserPortfolioBenchmarkDrawdownValueTrend`)

#### 🔴 BEFORE — user_portfolios CTE using `vw_portfolio_stocks_details`

```sql
WITH user_portfolios AS (
  SELECT DISTINCT v.portfolio_id
  FROM semantic_db.vw_portfolio_stocks_details v
  WHERE (v.user_id = 3 OR v.portfolio_id = 4)
    AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
),
...
```

#### 🟢 AFTER — lightweight join CTE

```sql
WITH user_portfolios AS (
  SELECT DISTINCT ps.portfolio_id
  FROM semantic_db.vw_portfolio p
  JOIN semantic_db.vw_portfolio_stocks ps ON ps.portfolio_id = p.portfolio_id
  JOIN semantic_db.vw_stocks_details sd   ON sd.stock_id = ps.stock_id
  WHERE (p.user_id = 3 OR ps.portfolio_id = 4)
    AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
),
daily_totals AS (
  SELECT
    v.valuation_date,
    SUM(v.portfolio_value_local_curr) AS total_portfolio_value_local_curr,
    SUM(v.drawdown_value_local_curr)  AS total_drawdown_value_local_curr
  FROM semantic_db.vw_portfolio_benchmark_drawdown_value_trend v
  JOIN user_portfolios up ON v.portfolio_id = up.portfolio_id
  WHERE v.valuation_date >= '2026-03-24'  -- 90 days ago
  GROUP BY v.valuation_date
)
SELECT
  v.valuation_date,
  dt.total_portfolio_value_local_curr AS portfolio_value_local_curr,
  v.benchmark_name,
  AVG(v.benchmark_value_local_curr) AS benchmark_value_local_curr,
  dt.total_drawdown_value_local_curr AS drawdown_value_local_curr
FROM semantic_db.vw_portfolio_benchmark_drawdown_value_trend v
JOIN user_portfolios up ON v.portfolio_id = up.portfolio_id
JOIN daily_totals dt ON v.valuation_date = dt.valuation_date
WHERE v.valuation_date >= '2026-03-24'
GROUP BY v.valuation_date, dt.total_portfolio_value_local_curr, dt.total_drawdown_value_local_curr, v.benchmark_name
ORDER BY v.valuation_date ASC;
```

---

### 5. Portfolio News CTE (`getPortfolioNews`)

#### 🔴 BEFORE

```sql
WITH portfolio_stocks_scoped AS (
  SELECT DISTINCT v.stock_id
  FROM semantic_db.vw_portfolio_stocks_details v
  WHERE v.portfolio_id = 4
    AND (v.action IS NULL OR LOWER(COALESCE(v.action, '')) != 'delete')
),
...
```

#### 🟢 AFTER (uses lightweight direct view)

```sql
WITH portfolio_stocks_scoped AS (
  SELECT DISTINCT ps.stock_id
  FROM semantic_db.vw_portfolio_stocks ps
  WHERE ps.portfolio_id = 4
    AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
),
...
```

---

### 6. Global Watchlist (`getGlobalWatchlist`)

#### 🔴 BEFORE

```sql
WITH portfolio_holdings AS (
  SELECT
    v.stock_id,
    MAX(v.quantity) as quantity,
    MAX(v.priority) as priority,
    MAX(v.portfolio_id) as portfolio_id,
    CASE
      WHEN BOOL_OR(LOWER(COALESCE(v.action, '')) = 'active')   THEN 'Active'
      WHEN BOOL_OR(LOWER(COALESCE(v.action, '')) = 'inactive') THEN 'Inactive'
      ELSE MAX(v.action)
    END as action
  FROM semantic_db.vw_portfolio_stocks_details v
  WHERE v.portfolio_id IN (4)
    AND (v.action IS NULL OR LOWER(v.action) != 'delete')
  GROUP BY v.stock_id
)
...
```

#### 🟢 AFTER

```sql
WITH portfolio_holdings AS (
  SELECT
    ps.stock_id,
    MAX(ps.quantity)     AS quantity,
    MAX(ps.priority)     AS priority,
    MAX(ps.portfolio_id) AS portfolio_id,
    CASE
      WHEN BOOL_OR(LOWER(COALESCE(ps.action, '')) = 'active')   THEN 'Active'
      WHEN BOOL_OR(LOWER(COALESCE(ps.action, '')) = 'inactive') THEN 'Inactive'
      ELSE MAX(ps.action)
    END AS action
  FROM semantic_db.vw_portfolio_stocks ps
  WHERE ps.portfolio_id IN (4)
    AND (ps.action IS NULL OR LOWER(ps.action) != 'delete')
  GROUP BY ps.stock_id
)
SELECT * FROM (
  SELECT DISTINCT ON (v.stock_id)
    ph.portfolio_id, v.stock_id, v.ticker, v.canonical_ticker, v.company_name,
    v.sector, v.country_name, v.country_name_display, ph.action, ph.quantity,
    v.local_currency, v.last_price_local_curr, v.last_price_usd,
    v.value_local_curr, v.value_usd,
    v.day_price_change_local_curr, v.day_price_change_usd, v.day_price_change_pct,
    v.yfinance_closing_price, v.yfinance_close_price_change_pct, v.yfinance_close_price_change,
    v.volume, v.volume_30d, v.off_market_volume, v.off_market_volume_30d,
    v.sentiment_score, v.sentiment_label, v.flag_type, v.flag_description,
    v.price_date, ph.priority
  FROM semantic_db.vw_stocks_details v
  JOIN portfolio_holdings ph ON v.stock_id = ph.stock_id
  WHERE (ph.action IS NULL OR LOWER(ph.action) != 'delete')
  ORDER BY v.stock_id, v.price_date DESC
) t
ORDER BY COALESCE(t.priority, 0) DESC, t.stock_id DESC;
```

---

### 7. Portfolio Alerts (`getPortfolioAlerts`) — Already Optimized

This query was already using direct tables (`ingest_db.portfolio_stocks`, `ingest_db.stocks`) — no view change needed.

```sql
-- Already optimal — uses base tables not views
WITH active_stocks AS (
  SELECT DISTINCT ps.stock_id, s.canonical_ticker, s.ticker
  FROM ingest_db.portfolio_stocks ps
  JOIN ingest_db.stocks s ON s.stock_id = ps.stock_id
  WHERE ps.portfolio_id = 4
    AND (ps.action IS NULL OR LOWER(COALESCE(ps.action, '')) != 'delete')
)
SELECT
  4::int AS portfolio_id,
  v.alert_id,
  v.stock_id,
  COALESCE(v.stock_symbol, a.ticker)::text   AS stock_symbol,
  COALESCE(v.alert_type,   '')::text         AS alert_type,
  COALESCE(v.description,  '')::text         AS description,
  COALESCE(v.source,       '')::text         AS source,
  COALESCE(v.alert_date, v.created_at)::text AS alert_date,
  COALESCE(v.severity,     '')::text         AS severity,
  COALESCE(v.url,          '')::text         AS url,
  COALESCE(v.status,       '')::text         AS status,
  COALESCE(v.created_at, v.alert_date)::text AS created_at,
  a.canonical_ticker
FROM semantic_db.vw_stocks_market_alerts v
JOIN active_stocks a ON a.stock_id = v.stock_id
WHERE UPPER(TRIM(COALESCE(v.alert_type, ''))) NOT IN ('NEWS', 'COMPANY_ANNOUNCEMENT')
ORDER BY COALESCE(v.alert_date, v.created_at) DESC, v.alert_id DESC
LIMIT 251 OFFSET 0;
```

---

## Files Changed (Backend)

| File | Methods Changed |
|------|----------------|
| `apps/backend/.../portfolio-stocks.service.ts` | `getPortfolioStocksDetails`, `getPortfolioHoldingsIdentifiers`, `getPortfolioSoftDeletedHoldingsIdentifiers` |
| `apps/backend/.../market-stocks.service.ts` | `getUserDefaultPortfolioStocksDetails`, `getSectorWiseUserStocksAllocation`, `getUserPortfolioBenchmarkDrawdownValueTrend`, `getGlobalWatchlist` |
| `apps/backend/.../portfolio-news.service.ts` | `getPortfolioNews` |
| `apps/backend/.../portfolio-mutations.service.ts` | `findSoftDeletedStocksToRestore` |

---

## EXPLAIN ANALYZE Key Findings

```
-- Portfolio mode (portfolio_id = 4, 51 rows):
-- Execution time: ~3.2 seconds

-- Market mode (user_id = 3, 51 rows):
-- Execution time: ~9.4 seconds (EXPLAIN showed 24s for full plan)

Key nodes from EXPLAIN ANALYZE:
  1. Seq Scan on forex_rates (rows=23629, loops=120) → ~2.8s total
     → FIX: CREATE INDEX on (source_currency, target_currency)

  2. LATERAL Sort (price_date DESC, loops=120) → ~1.9s total
     → Each stock fetches latest price row from vw_stocks_details

  3. Nested Loop in vw_stocks_details (stocks_sentiment_analysis partitioned)
     → Merge Append across partitions per stock
```

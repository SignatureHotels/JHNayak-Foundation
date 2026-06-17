# Production Loading Issue Analysis

Based on the review of the backend and frontend code for the Portfolio, Insights, and Chatroom pages, multiple compounding performance bottlenecks have been identified. These bottlenecks cause intermittent loading issues and application freezing, especially when dealing with a large number of stocks (e.g., 136 stocks in your production database) and multiple concurrent users.

Here is a comprehensive breakdown of the causes, categorized by general architectural issues and specific page-level bottlenecks:

## Part 1: Global Architectural Bottlenecks

### 1. Lack of Response Caching for External APIs
In `insights.service.ts`, the `getRealTimePrices` and `getTechnicalIndicatorRSI` methods make external HTTP requests to Financial Modeling Prep (FMP).
* **The Problem:** The service caches the *database ticker mapping*, but it **does not cache the actual FMP API responses**.
* **Impact:** If 5 users view the same 136 stocks, the backend makes 136 × 5 = 680 separate HTTP requests to FMP. This causes massive latency, potential IP rate-limiting, and `ECANCELED` Socket timeouts.

### 2. N+1 API Calls and Sequential Concurrency
The backend fetches real-time prices for each symbol one-by-one (batched by 4) in a loop:
* **The Problem:** For 136 stocks, the backend processes 34 sequential batches. If a batch takes 500ms, the entire request takes **17 seconds** to complete for a single user.
* **Impact:** Concurrency drops sharply as the Node.js event loop gets tied up waiting for hundreds of sequential network requests.

### 3. Unoptimized Database Queries (Full Table Scans)
When resolving tickers, the application calls `getStocksDetails`, which runs:
* `SELECT * FROM vw_stocks_details WHERE canonical_ticker = $1 OR ticker = $1 OR ticker LIKE '%' || $1 LIMIT 1`
* **The Problem:** The `LIKE '%...'` clause with a leading wildcard prevents the database from using standard indexes, forcing a full sequential scan.

### 4. Database Connection Pool Exhaustion
* **The Problem:** Node.js applications use a limited database connection pool. When a single user's request triggers dozens of parallel DB queries, it consumes the entire pool.
* **Impact:** Other users attempting to load the page are forced to wait for a database connection to free up, causing intermittent "proper loading" for some and timeouts for others.

### 5. Frontend Over-fetching Architecture
* **The Problem:** The frontend requests live pricing and indicators for *all* 136 portfolio stocks at once on initial load, rather than implementing pagination or virtualization (e.g., only fetching data for rows visible on the screen).

---

## Part 2: Page-Specific Bottlenecks

### Chatroom Listening Page (`ChatRoomListeningPage.tsx`)
* **Concurrent Heavy Component Loading:** The page renders `SentimentScore`, `WordCloud`, `ActiveChartBox`, `Alerts`, and `AIChartBot` concurrently using React Suspense. When filters change, they all refetch simultaneously, spamming the backend with 5+ heavy aggregation queries at once.
* **Aggressive "Load More" Payload Spikes:** The `handleLoadMore` function increments the lookback date by 90 days. If a user clicks this multiple times, it requests massive historical datasets (e.g., a full year of chat logs and word clouds), which causes huge JSON serialization overhead on the backend and massive memory spikes in the browser.

### Portfolio Page (`PortfolioPage.tsx`)
* **Thundering Herd Refetches:** The `bumpStocksGridRefresh` callback aggressively invalidates almost every React Query cache key (`['portfolio']`, `['user']`, `['global-watchlist']`, etc.). When a single stock is added/edited, this causes a "thundering herd" of dozens of simultaneous API requests to the backend to rebuild the entire portfolio view from scratch.
* **Massive Parallel Widget Loading:** The page mounts ~10 distinct widgets concurrently (`<StocksGrid>`, `<SectorAllocation>`, `<PortfolioValue>`, etc.). For a portfolio of 136 stocks, widgets like `SectorAllocation` and `PortfolioValue` must calculate metrics across *all 136 stocks*. Doing this 10 times concurrently blocks the main thread.

### Insights Page (`InsightsPage.tsx`)
* **Global Timeframe Thrashing:** Changing the `globalTimeframe` causes `<StockInsights>`, `<Alerts>`, `<Events>`, and `<CasualityAnalysis>` to all invalidate and fetch historical data concurrently. Like the other pages, this floods the backend with complex historical data queries without debouncing or staggered loading.

---

## Recommended Mitigation Strategy

### Phase 1: Implement Server-Side Caching (High Priority)
* Add a Redis or In-Memory TTL cache layer around the `getRealTimePrices` and `getTechnicalIndicatorRSI` methods.

### Phase 2: Frontend Virtualization & Debouncing
* Implement **Virtual Scrolling** (`react-window`) on the Portfolio table so it only fetches live prices for the ~10 stocks visible on the screen.
* Debounce filter changes on the Insights and Chatroom pages to prevent rapid-fire API spam when users adjust timeframes.

### Phase 3: Optimize Data Refresh Patterns
* Remove the aggressive cache invalidation (`bumpStocksGridRefresh`) in the Portfolio page. Instead, rely on optimistic UI updates or targeted cache invalidation for just the modified stock.

### Phase 4: Database & External API Optimization
* Remove the `LIKE '%...'` fallback in ticker resolution or implement a `pg_trgm` index.
* Switch to bulk/batch endpoints for Financial Modeling Prep (FMP) if available, instead of making sequential queries.

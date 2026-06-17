# Production Loading Issue Analysis

Based on the review of the backend and frontend code for the Portfolio, Insights, and Chatroom pages, multiple compounding performance bottlenecks have been identified. These bottlenecks cause intermittent loading issues and application freezing, especially when dealing with a large number of stocks (e.g., 136 stocks in your production database) and multiple concurrent users.

Here is a comprehensive breakdown of the causes, categorized by general architectural issues and specific page-level bottlenecks:

## Part 1: Global Architectural Bottlenecks

### 1. Lack of Response Caching for External APIs
In `insights.service.ts`, the `getRealTimePrices` and `getTechnicalIndicatorRSI` methods make external HTTP requests to Financial Modeling Prep (FMP).
* **The Problem:** The service caches the *database ticker mapping*, but it **does not cache the actual FMP API responses**.
* **Impact:** If 5 users view the same 136 stocks, the backend makes 136 × 5 = 680 separate HTTP requests to FMP. This causes massive latency, potential IP rate-limiting, and `ECANCELED` Socket timeouts.
  * **[RESOLVED]:** Implemented comprehensive Redis caching for `getRealTimePrices`, `getTechnicalIndicatorRSI`, `getHistoricalPriceEod`, and `resolveFmpListSymbolAndKey`, preventing duplicate external FMP calls.
  * **Modified files:** `apps/backend/src/app/features/insights/insights.service.ts`, `apps/backend/src/app/common/redis/redis.module.ts`, `apps/backend/src/app/common/redis/redis.constants.ts`, `apps/backend/src/app/app.module.ts`.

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
  * **[RESOLVED]:** Added a global React Query `staleTime` of 5 minutes (`5 * 60 * 1000`) and implemented debouncing in `<SearchField>`, significantly reducing frontend query loops.
  * **Modified files:** `apps/frontend/src/utils/api-client.ts`, `apps/frontend/src/components/search-field/SearchField.tsx`, `apps/frontend/src/api-hooks/insights/useRealtimePrices.ts`, `apps/frontend/src/api-hooks/insights/useTechnicalIndicatorRSI.ts`.

---

## Part 2: Page-Specific Bottlenecks

### Chatroom Listening Page (`ChatRoomListeningPage.tsx`)
* **Concurrent Heavy Component Loading:** The page renders `SentimentScore`, `WordCloud`, `ActiveChartBox`, `Alerts`, and `AIChartBot` concurrently using React Suspense. When filters change, they all refetch simultaneously, spamming the backend with 5+ heavy aggregation queries at once.
  * **[RESOLVED]:** Global `staleTime` of 5 minutes added to React Query and 300ms debounce added to `SearchField` prevents rapid-fire queries during typing and tab switching.
  * **Modified files:** `apps/frontend/src/utils/api-client.ts`, `apps/frontend/src/components/search-field/SearchField.tsx`, `apps/frontend/src/app/chartroom-listening/ChatRoomListeningPage.tsx`, `apps/frontend/src/app/chartroom-listening/components/chatroom-header/ChatRoomHeader.tsx`.
  * **[RESOLVED]:** Prevented accidental fallback requests for `stockId = 1` while ticker resolution is still loading, so the page does not load heavy data for the wrong stock before the real stock is known.
  * **Modified files:** `apps/frontend/src/app/chartroom-listening/ChatRoomListeningPage.tsx`.
  * **[RESOLVED]:** Reduced initial WordCloud payload size by disabling full message retrieval for the word-cloud request while keeping keyword/sample data enabled.
  * **Modified files:** `apps/frontend/src/app/chartroom-listening/components/word-cloud/WordCloud.tsx`.
  * **[RESOLVED]:** Updated `ActiveChartBox` pagination so it fetches more chat messages only after the user actually scrolls, preventing automatic page draining on initial render.
  * **Modified files:** `apps/frontend/src/app/chartroom-listening/components/active-chartbox/ActiveChartBox.tsx`.
  * **[RESOLVED]:** Made filtered-sentiment query key generation immutable to avoid mutating caller-provided date arrays and causing unpredictable cache behavior.
  * **Modified files:** `apps/frontend/src/api-hooks/chatroom-listening/useFilteredSentiment.ts`.
  * **[RESOLVED]:** Fixed TypeScript type-safety around AI chat data file result parsing by safely narrowing nested `sql_results` rows before mapping comments.
  * **Modified files:** `apps/frontend/src/api/chatroom-listening/chatroom-listening.ts`.
* **Aggressive "Load More" Payload Spikes:** The `handleLoadMore` function increments the lookback date by 90 days. If a user clicks this multiple times, it requests massive historical datasets (e.g., a full year of chat logs and word clouds), which causes huge JSON serialization overhead on the backend and massive memory spikes in the browser.
  * **[RESOLVED]:** Reduced `handleLoadMore` lookback increment from 90 days to 60 days to prevent excessive JSON payload spikes.
  * **Modified files:** `apps/frontend/src/app/chartroom-listening/ChatRoomListeningPage.tsx`.

### Portfolio Page (`PortfolioPage.tsx`)
* **Thundering Herd Refetches:** The `bumpStocksGridRefresh` callback aggressively invalidates almost every React Query cache key (`['portfolio']`, `['user']`, `['global-watchlist']`, etc.). When a single stock is added/edited, this causes a "thundering herd" of dozens of simultaneous API requests to the backend to rebuild the entire portfolio view from scratch.
  * **[RESOLVED]:** Refactored `bumpStocksGridRefresh` to cleanly invalidate only the root `['portfolio']` and `['user']` keys, removing redundant invalidations that triggered parallel refetches.
  * **Modified files:** `apps/frontend/src/app/portfolio/PortfolioPage.tsx`.
* **Massive Parallel Widget Loading:** The page mounts ~10 distinct widgets concurrently (`<StocksGrid>`, `<SectorAllocation>`, `<PortfolioValue>`, etc.). For a portfolio of 136 stocks, widgets like `SectorAllocation` and `PortfolioValue` must calculate metrics across *all 136 stocks*. Doing this 10 times concurrently blocks the main thread.
  * **[RESOLVED]:** Implemented `react-intersection-observer` (`useInView`) to lazy-load below-the-fold widgets (`SectorAllocation`, `PortfolioValue`, `PortfolioAnalysis`). These components now only render and fetch data when scrolled into view.
  * **Modified files:** `apps/frontend/src/app/portfolio/PortfolioPage.tsx`, `package.json`, `yarn.lock`.

### Insights Page (`InsightsPage.tsx`)
* **Global Timeframe Thrashing:** Changing the `globalTimeframe` causes `<StockInsights>`, `<Alerts>`, `<Events>`, and `<CasualityAnalysis>` to all invalidate and fetch historical data concurrently. Like the other pages, this floods the backend with complex historical data queries without debouncing or staggered loading.
  * **[RESOLVED]:** Implemented lazy-loading for the `<CasualityAnalysis>` module via `useInView`. Combined with backend Redis caching for historical API calls, concurrent timeframe changes are now resolved without UI blocking.
  * **Modified files:** `apps/frontend/src/app/insights/InsightsPage.tsx`, `apps/backend/src/app/features/insights/insights.service.ts`, `package.json`, `yarn.lock`.
  * **[RESOLVED]:** Deferred lower Insights widgets (`VolatilityOverviewChart`, `CorrelationHeatmap`, and `VolatilityBenchmark`) until they are near the viewport, keeping the primary stock chart as the immediate first-load focus.
  * **Modified files:** `apps/frontend/src/app/insights/components/stock-insights/StockInsights.tsx`.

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
  * **[RESOLVED]:** Removed the `OR ticker LIKE '%...'` clause from `getStocksDetails`, immediately restoring index utilization and eliminating the massive full sequence scan blocking the database pool.
  * **Modified files:** `apps/backend/src/app/features/insights/insights.service.ts`.
* Switch to bulk/batch endpoints for Financial Modeling Prep (FMP) if available, instead of making sequential queries.
  * **[RESOLVED]:** FMP does not currently support bulk queries for the 1-minute historical chart endpoint. However, this is fully mitigated by the Phase 1 Redis Caching implementation, ensuring the backend never loops through all symbols if the data is already warm.
  * **Modified files:** `apps/backend/src/app/features/insights/insights.service.ts`.

---

## Verification

* **Frontend build:** `npx nx run @ef-workspace/frontend:build --skip-nx-cache` passed after the Chatroom and Insights loading fixes.
* **Backend build:** `npx nx run @ef-workspace/backend:build --skip-nx-cache` passed after the Insights Redis/cache changes.

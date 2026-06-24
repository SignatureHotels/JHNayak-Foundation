import { useMemo } from 'react';
import { format, isSameDay, startOfDay } from 'date-fns';
import { StocksSentimentAnalysis } from '@ef-workspace/shared-utility';
import { getTimeRange } from '../../../utils/dateFilters';
import { useStocksSentimentAnalysis } from '../../../../../api-hooks/chatroom-listening/useStocksSentimentAnalysis';
import { useStocksPriceDataHistory } from '../../../../../api-hooks/chatroom-listening/useStocksPriceDataHistory';
import { useRealtimePrices } from '../../../../../api-hooks/insights/useRealtimePrices';
import { useHistoricalPriceEod } from '../../../../../api-hooks/insights/useHistoricalPriceEod';
import { useFilteredSentiment } from '../../../../../api-hooks/chatroom-listening/useFilteredSentiment';
import { useStocksEvents } from '../../../../../api-hooks/insights/useStocksEvents';
import {
    RealTimePriceRecord,
    type StockChartMetadata,
} from '../../../../../api/insights/insights';
import { useStockChartMetadata } from '../../../../../api-hooks/insights/useStockChartMetadata';
import { useAfterMarketData } from '../../../../../api-hooks/insights/useAfterMarketData';
import { useResolvedStockPriceDisplay } from '../../../../../api-hooks/insights/useResolvedStockPriceDisplay';
import { normalizeTickerForInsights } from '../../../../../utils/normalizeTickerForInsights';
import { transformHistoricalEodToChart } from '../../../../insights/utils/price-chart-transforms';
import { getPriceAxisScale } from '../../../../insights/utils/price-formatting';
import {
    buildAfterMarketDataMap,
    buildNextMinutePricePointTime,
    getLatestRealtimeDateKey,
    hasRealtimeRowsForDate,
} from '../../../../insights/utils/chart-price-helpers';

export type SessionSentimentOverlay = string[];

export interface UseSentimentChartDataProps {
    stockId: number;
    ticker?: string;
    timeFilter: string;
    reactionFilter: string;
    /** Which session line(s) to show alongside avg sentiment. Defaults to ['overall']. */
    sessionSentimentOverlay?: SessionSentimentOverlay;
    activeFilters?: {
        countries: string[];
        platforms: string[];
        influencers: string[];
        chatRooms: string[];
    };
    customDateRange?: { start: Date | null; end: Date | null };
}

export type PriceRow = {
    captured_at?: string | null;
    price_usd?: number | string | null;
    stock_id?: number;
};

export const useSentimentChartData = ({
    stockId,
    ticker,
    timeFilter,
    reactionFilter,
    sessionSentimentOverlay = ['overall'],
    activeFilters,
    customDateRange,
}: UseSentimentChartDataProps) => {
    // Calculate time range based on filter or custom range
    const { startDate, endDate } = useMemo(() => {
        if (customDateRange?.start && customDateRange?.end) {
            const start = new Date(customDateRange.start);
            start.setHours(0, 0, 0, 0);
            const end = new Date(customDateRange.end);
            end.setHours(23, 59, 59, 999);
            return {
                startDate: start.toISOString(),
                endDate: end.toISOString()
            };
        }
        return getTimeRange(timeFilter);
    }, [timeFilter, customDateRange]);

    const isToday = timeFilter === 'today';

    /** EOD lookback with buffer (aligned with Insights chart patterns). */
    const eodFetchDays = useMemo(() => {
        if (isToday) return 14;
        if (customDateRange?.start && customDateRange?.end) {
            const span =
                Math.ceil(
                    (new Date(customDateRange.end).getTime() -
                        new Date(customDateRange.start).getTime()) /
                    86400000
                ) + 14;
            return Math.min(Math.max(span, 14), 3700);
        }
        const map: Record<string, number> = {
            'last-week': 14,
            'last-month': 45,
            'last-2-months': 75,
            'last-3-months': 130,
            'last-6-months': 230,
        };
        return map[timeFilter] ?? 14;
    }, [isToday, timeFilter, customDateRange]);

    const { data: metadata } = useStockChartMetadata(ticker || '', !!ticker);

    const fallbackStockTicker = useMemo(
        () => normalizeTickerForInsights(ticker),
        [ticker]
    );

    /** Same fallback as Insights so FMP EOD/realtime run before metadata resolves. */
    const effectiveMeta = useMemo<StockChartMetadata | null>(() => {
        if (metadata) return metadata;
        if (!fallbackStockTicker) return null;
        return {
            stock_ticker: fallbackStockTicker,
            peer_ticker: '',
            benchmark_ticker: '',
            forex_pairs: [],
            local_currency: 'USD',
            target_currency: 'USD',
        };
    }, [metadata, fallbackStockTicker]);

    const mainSymbolList = useMemo(() => {
        return [effectiveMeta?.stock_ticker || fallbackStockTicker].filter(Boolean);
    }, [effectiveMeta?.stock_ticker, fallbackStockTicker]);

    const currencyCode =
        metadata?.local_currency ?? effectiveMeta?.local_currency;

    // Check if the current range includes "Today"
    const isTodayIncluded = useMemo(() => {
        if (!startDate || !endDate) return false;
        const now = new Date();
        const start = new Date(startDate);
        const end = new Date(endDate);

        // Simple string compare or date object compare
        // "end" is usually today or future for 'last-x' filters
        return now >= start && now <= new Date(end.getTime() + 86400000); // Add buffer for exact time match
    }, [startDate, endDate]);

    const { data: realtimeBySymbol, isLoading: isRealtimeLoading } =
        useRealtimePrices(mainSymbolList, Boolean(ticker) && mainSymbolList.length > 0);

    const latestRealtimeDateKey = useMemo(
        () =>
            getLatestRealtimeDateKey(
                realtimeBySymbol,
                effectiveMeta?.stock_ticker
            ),
        [realtimeBySymbol, effectiveMeta?.stock_ticker]
    );

    const { data: eodBySymbol = {}, isLoading: isEodLoading } =
        useHistoricalPriceEod(
            mainSymbolList,
            eodFetchDays,
            Boolean(ticker) && mainSymbolList.length > 0
        );

    // Prepare filters for global API calls (fallback)
    const sentimentFilters = useMemo(
        () => ({
            startDate,
            endDate,
            sentimentLabel: reactionFilter !== 'all' ? reactionFilter : undefined,
        }),
        [startDate, endDate, reactionFilter]
    );

    const { data: globalSentimentData = [], isLoading: isLoadingGlobalSentiment } =
        useStocksSentimentAnalysis(stockId, sentimentFilters);

    const { data: dbPriceHistory = [], isLoading: isDbPriceLoading } =
        useStocksPriceDataHistory(
            stockId,
            { startDate, endDate },
            !!stockId
        );

    // After-Market data for price line
    const { data: afterMarketData } = useAfterMarketData(stockId, isToday);
    const {
        displayPrice: resolvedDisplayPrice,
        hasLiveIntraday: hasResolvedLiveIntraday,
    } =
        useResolvedStockPriceDisplay(stockId, ticker);

    // Generate dates for filtered API
    const dates = useMemo(() => {
        if (!startDate || !endDate) return [];
        const dateArray: string[] = [];
        const currentDate = new Date(startDate);
        const stopDate = new Date(endDate);
        let safetyCounter = 0;
        while (currentDate <= stopDate && safetyCounter < 366) {
            dateArray.push(format(currentDate, 'yyyy-MM-dd'));
            currentDate.setDate(currentDate.getDate() + 1);
            safetyCounter++;
        }
        return dateArray;
    }, [startDate, endDate]);

    const apiFilters = useMemo(() => activeFilters ? {
        source_names: (activeFilters.chatRooms && activeFilters.chatRooms.length > 0) ? activeFilters.chatRooms : undefined,
        platforms: activeFilters.platforms,
        influencers: activeFilters.influencers,
        countries: activeFilters.countries,
        sentiment: reactionFilter !== 'all' ? reactionFilter : undefined,
    } : undefined, [activeFilters, reactionFilter]);

    // Fetch filtered sentiment
    const { data: filteredApiData, isLoading: isFilteredLoading, isFetching: isFilteredFetching } = useFilteredSentiment(
        stockId,
        dates,
        apiFilters,
        false // Do NOT fetch messages for chart (performance optimization)
    );

    // Filter chat messages - Not needed for chart anymore, but if required by other logic, it will be empty
    const filteredChatMessages = useMemo(() => {
        // Optimized: Returns empty list as we don't fetch messages here
        return [];
    }, []);

    // ... (rest of filtering logic effectively skipped for messages)

    const hasActiveFilters = useMemo(() => {
        if (!activeFilters) return false;
        return (
            activeFilters.countries.length > 0 ||
            activeFilters.platforms.length > 0 ||
            activeFilters.influencers.length > 0 ||
            activeFilters.chatRooms.length > 0
        );
    }, [activeFilters]);

    // Price series: Insights parity — EOD spine, DB overrides by calendar day, realtime tail when range includes today.
    const priceDataToUse = useMemo(() => {
        const parseRtDate = (d: string) => new Date(d.replace(' ', 'T'));

        const stockTicker =
            effectiveMeta?.stock_ticker || fallbackStockTicker || '';

        const dbMapped: PriceRow[] = Array.isArray(dbPriceHistory)
            ? dbPriceHistory
                .map((row: any) => {
                    const timestamp = row.price_date || row.captured_at;
                    const rawPrice =
                        row.price_local_curr ?? row.closing_price_local_curr;
                    if (!timestamp || rawPrice === null || rawPrice === undefined)
                        return null;
                    const parsedPrice =
                        typeof rawPrice === 'number'
                            ? rawPrice
                            : parseFloat(String(rawPrice));
                    if (!Number.isFinite(parsedPrice)) return null;
                    return {
                        stock_id: stockId,
                        price_usd: parsedPrice,
                        captured_at: timestamp,
                    } as PriceRow;
                })
                .filter((p): p is PriceRow => !!p)
            : [];

        if (isToday && stockTicker) {
            const rt: RealTimePriceRecord[] =
                realtimeBySymbol?.[stockTicker] || [];
            const latestRealtimeDateKey = getLatestRealtimeDateKey(
                realtimeBySymbol,
                stockTicker
            );

            if (!latestRealtimeDateKey) return [];

            const todayStart = startOfDay(new Date(`${latestRealtimeDateKey}T00:00:00`));
            const todayEod = Array.isArray(eodBySymbol[stockTicker])
                ? (eodBySymbol[stockTicker] as any[]).find(
                    (row) => row.date === latestRealtimeDateKey && row.close != null
                )
                : undefined;
            const todayClosePrice = todayEod
                ? typeof todayEod.close === 'number'
                    ? todayEod.close
                    : parseFloat(String(todayEod.close))
                : undefined;

            if (Array.isArray(rt) && rt.length > 0) {
                const sortedRt = [...rt]
                    .filter((record) =>
                        String(record.date || '').startsWith(latestRealtimeDateKey)
                    )
                    .sort(
                        (a, b) => parseRtDate(a.date).getTime() - parseRtDate(b.date).getTime()
                    );
                if (sortedRt.length === 0) return [];
                const closeTime = buildNextMinutePricePointTime(
                    sortedRt[sortedRt.length - 1]?.date,
                    todayStart
                );
                const rows = sortedRt.map((r) => ({
                    stock_id: stockId,
                    price_usd: r.close,
                    captured_at: r.date || new Date().toISOString(),
                }));

                if (
                    !hasResolvedLiveIntraday &&
                    todayClosePrice !== undefined &&
                    todayClosePrice !== null &&
                    rows.length > 0
                ) {
                    const lastRtTime = new Date(rows[rows.length - 1].captured_at).getTime();
                    if (closeTime.getTime() > lastRtTime) {
                        return [
                            ...rows,
                            {
                                stock_id: stockId,
                                price_usd: todayClosePrice,
                                captured_at: closeTime.toISOString(),
                            },
                        ];
                    }
                }

                return rows;
            }

            if (dbMapped.length > 0) {
                const rows = [...dbMapped];
                const lastCapturedAt = rows[rows.length - 1]?.captured_at;
                const closeTime = buildNextMinutePricePointTime(undefined, todayStart);
                if (
                    !hasResolvedLiveIntraday &&
                    todayClosePrice !== undefined &&
                    todayClosePrice !== null &&
                    lastCapturedAt
                ) {
                    const lastRowTime = new Date(lastCapturedAt).getTime();
                    if (closeTime.getTime() > lastRowTime) {
                        rows.push({
                            stock_id: stockId,
                            price_usd: todayClosePrice,
                            captured_at: closeTime.toISOString(),
                        });
                    }
                }
                return rows;
            }

            if (Array.isArray(eodBySymbol[stockTicker]) && eodBySymbol[stockTicker].length > 0) {
                const closeTime = buildNextMinutePricePointTime(undefined, todayStart);
                const rows = (eodBySymbol[stockTicker] as any[]).map((row) => ({
                    stock_id: stockId,
                    price_usd: row.close,
                    captured_at:
                        row.date === latestRealtimeDateKey
                            ? closeTime.toISOString()
                            : `${row.date}T00:00:00Z`,
                }));
                if (
                    !hasResolvedLiveIntraday &&
                    todayClosePrice !== undefined &&
                    todayClosePrice !== null &&
                    (rows.length === 0 || rows[rows.length - 1].captured_at !== closeTime.toISOString())
                ) {
                    rows.push({
                        stock_id: stockId,
                        price_usd: todayClosePrice,
                        captured_at: closeTime.toISOString(),
                    });
                }
                return rows;
            }
            return [];
        }

        const startDateObj = startOfDay(new Date(startDate));

        const mapEodPointsToRows = (
            points: ReturnType<typeof transformHistoricalEodToChart>
        ): PriceRow[] =>
            points
                .filter(
                    (p) =>
                        p.stock != null && !Number.isNaN(Number(p.stock))
                )
                .map((p) => ({
                    stock_id: stockId,
                    price_usd: Number(p.stock),
                    captured_at: p.time.toISOString(),
                }));

        let rows: PriceRow[] = [];

        if (effectiveMeta) {
            const basePoints = transformHistoricalEodToChart(
                eodBySymbol,
                effectiveMeta,
                startDateObj
            );
            const baseRows = mapEodPointsToRows(basePoints);

            if (dbMapped.length === 0) {
                rows = baseRows;
            } else if (baseRows.length === 0) {
                rows = dbMapped;
            } else {
                rows = baseRows.map((row) => {
                    const pDateStr = row.captured_at?.split('T')[0];
                    if (!pDateStr) return row;
                    const match = dbPriceHistory.find((ph: any) => {
                        const phDate = ph.price_date || ph.captured_at;
                        return phDate && String(phDate).startsWith(pDateStr);
                    });
                    if (!match) return row;
                    const raw =
                        match.price_local_curr ??
                        match.closing_price_local_curr;
                    if (raw === null || raw === undefined) return row;
                    const val =
                        typeof raw === 'number' ? raw : parseFloat(String(raw));
                    if (!Number.isFinite(val)) return row;
                    return { ...row, price_usd: val };
                });
            }
        } else {
            rows = dbMapped;
        }

        if (
            isTodayIncluded &&
            hasResolvedLiveIntraday &&
            stockTicker &&
            realtimeBySymbol?.[stockTicker]
        ) {
            const rawRecords = realtimeBySymbol[stockTicker];
            if (Array.isArray(rawRecords) && rawRecords.length > 0) {
                const latestRecord = [...rawRecords]
                    .sort(
                        (a, b) =>
                            parseRtDate(a.date).getTime() -
                            parseRtDate(b.date).getTime()
                    )
                    .pop();
                if (latestRecord) {
                    const latestRealTime = parseRtDate(latestRecord.date);
                    const lastRow = rows[rows.length - 1];
                    if (lastRow?.captured_at) {
                        const lastHist = new Date(lastRow.captured_at);
                        const sameDay = isSameDay(lastHist, latestRealTime);
                        if (sameDay) {
                            rows = [
                                ...rows.slice(0, -1),
                                {
                                    ...lastRow,
                                    price_usd: latestRecord.close,
                                    captured_at: latestRealTime.toISOString(),
                                },
                            ];
                        } else if (
                            latestRealTime.getTime() > lastHist.getTime()
                        ) {
                            rows = [
                                ...rows,
                                {
                                    stock_id: stockId,
                                    price_usd: latestRecord.close,
                                    captured_at: latestRealTime.toISOString(),
                                },
                            ];
                        }
                    } else {
                        rows = [
                            {
                                stock_id: stockId,
                                price_usd: latestRecord.close,
                                captured_at: latestRealTime.toISOString(),
                            },
                        ];
                    }
                }
            }
        }

        const resolvedPrice =
            typeof resolvedDisplayPrice === 'number'
                ? resolvedDisplayPrice
                : Number(resolvedDisplayPrice);

        if (
            isTodayIncluded &&
            !hasResolvedLiveIntraday &&
            hasRealtimeRowsForDate(realtimeBySymbol, stockTicker) &&
            Number.isFinite(resolvedPrice) &&
            resolvedPrice > 0 &&
            rows.length > 0
        ) {
            const lastIndex = rows.length - 1;
            rows = rows.map((row, index) =>
                index === lastIndex ? { ...row, price_usd: resolvedPrice } : row
            );
        }

        return rows;
    }, [
        isToday,
        ticker,
        effectiveMeta,
        fallbackStockTicker,
        realtimeBySymbol,
        eodBySymbol,
        stockId,
        isTodayIncluded,
        dbPriceHistory,
        startDate,
        resolvedDisplayPrice,
        hasResolvedLiveIntraday,
    ]);

    // Track After-Market flags in a more persistent way during chartData construction
    // Only apply after-market overrides for the today chart.
    const afterMarketMap = useMemo(() => {
        if (isToday && Array.isArray(afterMarketData)) {
            return buildAfterMarketDataMap(afterMarketData);
        }
        return new Map<string, any>();
    }, [isToday, afterMarketData]);

    // Main Chart Data Merge & Aggregation Logic
    const chartData = useMemo(() => {
        const currentAfterMarketMap = new Map(afterMarketMap);
        if (
            !stockId ||
            (!hasActiveFilters && isLoadingGlobalSentiment && !filteredApiData) ||
            (isToday ? isRealtimeLoading : isEodLoading)
        ) {
            return [];
        }

        const startDateObj = isToday && latestRealtimeDateKey
            ? new Date(`${latestRealtimeDateKey}T00:00:00`)
            : new Date(startDate);
        const endDateObj = isToday && latestRealtimeDateKey
            ? new Date(`${latestRealtimeDateKey}T23:59:59.999`)
            : new Date(endDate);

        let sourceData: any[] = [];
        // let useSource = 'none';

        if (filteredApiData && filteredApiData.date_results) {
            // Use daily average directly if available
            sourceData = filteredApiData.date_results.map((result: any) => ({
                stock_id: stockId,
                analyzed_at: `${result.date}T00:00:00Z`, // Use date start
                sentiment_score: result.avg_sentiment_score, // Use pre-calculated average
                sentiment_label: result.sentiment_label,
                analysis_description: 'Daily Average',
                analyzed_by: 'LLM_AGGREGATED',
                total_messages: result.total_messages, // Add aggregate count
                premarket_sentiment: result.premarket_sentiment ?? null,
                postmarket_sentiment: result.postmarket_sentiment ?? null,
                // Mock message fields
                country: null,
                platform: null,
                source_url: null,
                source_name: null
            }));
            // If active filters are present, we assume the API has already filtered the result or we might be unable to post-filter aggregated data correctly.
            // But since the user specifically asked to use avg_sentiment_score from the response which seems to be top-level per day, we use that.
            // Note: If the user wants to filter THIS average by platform, we can't unless the API returns breakdowns or we fall back to messages.
            // Given the prompt "now we need to take avg_sentiment_score", we prioritize this field.
        } else {
            sourceData = globalSentimentData;
        }

        let finalSentimentData: StocksSentimentAnalysis[] = [];
        if (hasActiveFilters && !filteredApiData) { // Only post-filter if NOT using filteredApiData (which presumably respects filters or returns messages)
            finalSentimentData = sourceData
                .filter((msg) => {
                    if (!msg.analyzed_at || msg.sentiment_score === null || msg.sentiment_score === undefined) {
                        return false;
                    }
                    // ... existing filtering logic for global data ...
                    if (activeFilters) {
                        if (activeFilters.countries.length > 0 && !activeFilters.countries.includes(msg.country || '')) return false;
                        if (activeFilters.platforms.length > 0 && !activeFilters.platforms.includes(msg.platform || '')) return false;
                        if (activeFilters.influencers.length > 0) {
                            // Logic: If msg author is known, check if they are in the selected influencers list
                            // But aggregated global data might not have author info. 
                            // This fallback only works well if we have message-level details.
                            // Assuming 'analyzed_by' === 'LLM' messages *might* have metadata if sourced from individual messages?
                            // Actually StocksSentimentAnalysis interface has limited fields.
                            // So filtering by influencer on global aggregated data is strictly NOT possible unless API supports it.
                            // We will assume global data is for general trend. If specific influencers needed, filteredApiData (API) is used.
                            // So we skip client-side filtering for influencers here or return false if strict?
                            // Let's rely on API. If we fall back to global, ignore influencer filter? 
                            // Or better: If influencer filter active, we rely on filteredApiData primarily. 
                            // If filteredApiData is missing (loading), we show global. 
                            // If we strictly filter global by influencer (which doesn't exist), we show nothing.
                            // Let's filter out if influencer active to be correct (hide global if specific influencer requested but data missing).
                            return false;
                        }
                        if (activeFilters.chatRooms.length > 0) {
                            const matchesRoom = activeFilters.chatRooms.some(room =>
                                (msg.source_url && msg.source_url.includes(room)) || (msg.source_name && msg.source_name.includes(room))
                            );
                            if (!matchesRoom) return false;
                        }
                    }
                    if (reactionFilter !== 'all' && msg.sentiment_label?.toLowerCase() !== reactionFilter) {
                        return false;
                    }
                    return true;
                })
                .map((msg) => ({
                    stock_id: msg.stock_id,
                    analyzed_at: msg.analyzed_at!,
                    sentiment_score: msg.sentiment_score!, // Already set to null/undefined check above
                    sentiment_label: msg.sentiment_label || 'neutral',
                    analysis_description: msg.analysis_description || '',
                    analyzed_by: 'LLM',
                    total_messages: (msg as any).total_messages // Preserve total_messages if present
                }));
        } else {
            // If filteredApiData is used, we assume it's already the correct dataset
            finalSentimentData = sourceData.map(d => ({
                stock_id: stockId,
                analyzed_at: d.analyzed_at,
                sentiment_score: d.sentiment_score,
                sentiment_label: d.sentiment_label,
                analysis_description: d.analysis_description,
                analyzed_by: d.analyzed_by,
                total_messages: d.total_messages, // Preserve total_messages
                premarket_sentiment: (d as any).premarket_sentiment ?? null,
                postmarket_sentiment: (d as any).postmarket_sentiment ?? null,
            }));
        }



        const validPrice = priceDataToUse.filter((item: PriceRow) => {
            if (!item.captured_at || item.price_usd === null || item.price_usd === undefined) return false;
            const capturedDate = new Date(item.captured_at);
            if (isNaN(capturedDate.getTime())) return false;
            return capturedDate >= startDateObj && capturedDate <= endDateObj;
        });

        const dataMap = new Map<string, {
            sentiment?: StocksSentimentAnalysis & { total_messages?: number };
            price?: PriceRow;
            timestamp: string;
        }
        >();

        // Aggregation Logic (Vertical Lines Fix)
        const getBucketSize = () => {
            switch (timeFilter) {
                case 'today': return 1000 * 60 * 15; // 15 mins
                case 'last-week': return 1000 * 60 * 60 * 4; // 4 hours
                case 'last-month': return 1000 * 60 * 60 * 12; // 12 hours
                default: return 1000 * 60 * 60 * 24; // 1 day
            }
        };

        // Initialize dataMap with all buckets to ensure continuous timeline (Gap Filling)
        const bucketSize = getBucketSize();

        let iterTime = startDateObj.getTime();
        const endTime = endDateObj.getTime();

        // Align iterTime to the first bucket
        iterTime = Math.floor(iterTime / bucketSize) * bucketSize;

        while (iterTime <= endTime) {
            const timestamp = new Date(iterTime).toISOString();
            if (!dataMap.has(timestamp)) {
                dataMap.set(timestamp, { timestamp });
            }
            iterTime += bucketSize;
        }

        const aggregatedSentimentMap = new Map<number, { sum: number; count: number; timestamp: string; label: string; totalMessages: number }>();
        const aggregatedPremarketMap = new Map<number, { sum: number; count: number }>();
        const aggregatedPostmarketMap = new Map<number, { sum: number; count: number }>();

        const mergeSessionScore = (
            map: Map<number, { sum: number; count: number }>,
            bucketKey: number,
            score: unknown
        ) => {
            if (typeof score !== 'number' || Number.isNaN(score)) return;
            const existingSession = map.get(bucketKey);
            if (existingSession) {
                existingSession.sum += score;
                existingSession.count += 1;
            } else {
                map.set(bucketKey, { sum: score, count: 1 });
            }
        };

        // Relaxed filter for counting purposes - we want to count aggregated messages even if sentiment is null?
        // Actually, the previous filter dropped items with null sentiment.
        // If the API return `date_results` with `avg_sentiment_score: null` but `total_messages: 5`, we were dropping it.
        // Let's create a separate list for aggregation that includes all date results.

        const validForAggregation = finalSentimentData.filter(item => {
            if (!item.analyzed_at) return false;
            const analyzedDate = new Date(item.analyzed_at);
            if (isNaN(analyzedDate.getTime())) return false;
            return analyzedDate >= startDateObj && analyzedDate <= endDateObj;
        });

        validForAggregation.forEach((item) => {
            if (!item.analyzed_at) return;
            const time = new Date(item.analyzed_at).getTime();
            const bucketTime = Math.floor(time / bucketSize) * bucketSize;

            mergeSessionScore(aggregatedPremarketMap, bucketTime, (item as any).premarket_sentiment);
            mergeSessionScore(aggregatedPostmarketMap, bucketTime, (item as any).postmarket_sentiment);

            const existing = aggregatedSentimentMap.get(bucketTime);
            // item can have total_messages from the API result
            const itemMessages = (item as any).total_messages || 0;
            const sentimentScore = item.sentiment_score;

            if (existing) {
                if (sentimentScore !== null && sentimentScore !== undefined) {
                    existing.sum += sentimentScore;
                    existing.count += 1;
                }
                existing.totalMessages += itemMessages; // Aggregate messages
            } else {
                aggregatedSentimentMap.set(bucketTime, {
                    sum: (sentimentScore !== null && sentimentScore !== undefined) ? sentimentScore : 0,
                    count: (sentimentScore !== null && sentimentScore !== undefined) ? 1 : 0,
                    timestamp: new Date(bucketTime).toISOString(),
                    label: item.sentiment_label || 'neutral',
                    totalMessages: itemMessages
                });
            }
        });

        const aggregatedSentiment: StocksSentimentAnalysis[] = Array.from(aggregatedSentimentMap.values()).map(bucket => ({
            analyzed_at: bucket.timestamp,
            sentiment_score: bucket.count > 0 ? bucket.sum / bucket.count : 0, // Avoid NaN
            sentiment_label: bucket.label,
            stock_id: stockId,
            analyzed_by: 'LLM',
            total_messages: bucket.totalMessages // Helper prop
        }));

        aggregatedSentiment.forEach((item: StocksSentimentAnalysis) => {
            if (!item.analyzed_at) return;
            // Align sentiment timestamp to bucket as well to match pre-filled map
            // Just use the timestamp from the bucket logic which is already aligned
            const timestamp = item.analyzed_at;

            const existing = dataMap.get(timestamp);
            if (existing) {
                existing.sentiment = item;
            } else {
                // Should exist due to pre-fill, but safety check
                dataMap.set(timestamp, { timestamp, sentiment: item });
            }
        });

        validPrice.forEach((item: PriceRow) => {
            if (!item.captured_at) return;
            // For price, we might need to snap to bucket if we want perfect alignment
            // But for now, let's try direct map. If EOD matches bucket (midnight), it works.
            const timestamp = item.captured_at;
            let targetEntry = dataMap.get(timestamp);

            // Logic: If exact timestamp not found, try to find the bucket it belongs to (for RT data mixing with buckets)
            if (!targetEntry) {
                const bucketTime = Math.floor(new Date(timestamp).getTime() / bucketSize) * bucketSize;
                const bucketTimestamp = new Date(bucketTime).toISOString();
                targetEntry = dataMap.get(bucketTimestamp);
            }

            if (targetEntry) {
                targetEntry.price = item;
            } else {
                // If distinct point needed (e.g. today Realtime), just add it
                dataMap.set(timestamp, { timestamp, price: item });
            }
        });

        const sortedData = Array.from(dataMap.values())
            .map((data) => {
                let sentimentScore: number | null = null;
                if (data.sentiment?.sentiment_score !== undefined && data.sentiment.sentiment_score !== null) {
                    const score = data.sentiment.sentiment_score;
                    sentimentScore = typeof score === 'string' ? parseFloat(score) : Number(score);
                    if (isNaN(sentimentScore)) sentimentScore = null;
                }

                let stockPrice: number | null = null;
                if (data.price?.price_usd !== undefined && data.price.price_usd !== null) {
                    const price = data.price.price_usd;
                    stockPrice = typeof price === 'string' ? parseFloat(price) : Number(price);
                    if (isNaN(stockPrice)) stockPrice = null;
                }

                let epsType: 'high' | 'low' | null = null;
                if (data.sentiment?.analysis_description && typeof data.sentiment.analysis_description === 'string') {
                    const description = data.sentiment.analysis_description.toLowerCase();
                    if (description.includes('high eps')) {
                        epsType = 'high';
                    } else if (description.includes('low eps')) {
                        epsType = 'low';
                    }
                }

                // Get pre-aggregated comment count (using helper property we added to aggregatedSentiment)
                const commentCount = (data.sentiment as any)?.total_messages || 0;

                // Check After-Market status
                const dateKey = format(new Date(data.timestamp), 'yyyy-MM-dd');
                const amData = currentAfterMarketMap.get(dateKey);
                let isAfterMarket = false;
                if (amData && stockPrice !== null) {
                    // Update price to off-market price
                    stockPrice = amData.off_market_price;
                    isAfterMarket = true;
                    currentAfterMarketMap.delete(dateKey);
                }

                const bucketMs = new Date(data.timestamp).getTime();
                const preAgg = aggregatedPremarketMap.get(bucketMs);
                const postAgg = aggregatedPostmarketMap.get(bucketMs);
                const premarketSentiment =
                    preAgg && preAgg.count > 0 ? preAgg.sum / preAgg.count : null;
                const postmarketSentiment =
                    postAgg && postAgg.count > 0 ? postAgg.sum / postAgg.count : null;

                return {
                    timestamp: data.timestamp,
                    time: new Date(data.timestamp),
                    sentimentScore,
                    stockPrice,
                    epsType,
                    commentCount,
                    isAfterMarket,
                    premarketSentiment,
                    postmarketSentiment,
                };
            })
            .sort((a, b) => a.time.getTime() - b.time.getTime());

        // Second pass: Append remaining After-Market data that didn't match an existing bucket
        if (!isToday && currentAfterMarketMap.size > 0) {
            const lastDataTime = sortedData.length > 0 ? sortedData[sortedData.length - 1].time.getTime() : 0;
            const remainingAM: any[] = [];

            currentAfterMarketMap.forEach((amData) => {
                const amTime = new Date(amData.date);
                amTime.setHours(23, 59, 59, 999);
                const amTimestamp = amTime.getTime();

                if (amTimestamp > lastDataTime) {
                    remainingAM.push({
                        timestamp: amTime.toISOString(),
                        time: amTime,
                        sentimentScore: null,
                        stockPrice: amData.off_market_price,
                        epsType: null,
                        commentCount: 0,
                        isAfterMarket: true,
                        premarketSentiment: null,
                        postmarketSentiment: null,
                    });
                }
            });

            if (remainingAM.length > 0) {
                sortedData.push(...remainingAM);
                sortedData.sort((a, b) => a.time.getTime() - b.time.getTime());
            }
        }

        return sortedData;
    }, [
        stockId,
        priceDataToUse,
        startDate,
        endDate,
        isEodLoading,
        isRealtimeLoading,
        isToday,
        latestRealtimeDateKey,
        timeFilter,
        activeFilters,
        hasActiveFilters,
        filteredApiData,
        globalSentimentData,
        isLoadingGlobalSentiment,
        reactionFilter
    ]);

    // Format time/date helper
    const formatTimeLabel = (timestamp: string, filter: string): string => {
        const date = new Date(timestamp);
        switch (filter) {
            case 'today': {
                const month = date.toLocaleString('en-US', { month: 'short' });
                const day = date.getDate();
                const hours = date.getHours().toString().padStart(2, '0');
                const minutes = date.getMinutes().toString().padStart(2, '0');
                return `${month} ${day}, ${hours}:${minutes}`;
            }
            case 'last-week': {
                const month = date.toLocaleString('en-US', { month: 'short' });
                const day = date.getDate();
                return `${month} ${day}`;
            }
            case 'last-month': {
                const monthShort = date.toLocaleString('en-US', { month: 'short' });
                const monthDay = date.getDate();
                return `${monthShort} ${monthDay}`;
            }
            case 'last-2-months': {
                const month2 = date.toLocaleString('en-US', { month: 'short' });
                const day2 = date.getDate();
                return `${month2} ${day2}`;
            }
            case 'custom': {
                const monthD = date.toLocaleString('en-US', { month: 'short' });
                const dayD = date.getDate();
                return `${monthD} ${dayD}`;
            }
            default: {
                const monthDef = date.toLocaleString('en-US', { month: 'short' });
                const dayDef = date.getDate();
                return `${monthDef} ${dayDef}`;
            }
        }
    };

    const transformedDataWithChange = useMemo(() => {
        return chartData.map((d, index) => {
            let previousPrice: number | null = null;
            for (let i = index - 1; i >= 0; i--) {
                if (chartData[i].stockPrice !== null && chartData[i].stockPrice !== undefined) {
                    previousPrice = chartData[i].stockPrice;
                    break;
                }
            }
            let priceChangePercent: number | null = null;
            if (d.stockPrice !== null && d.stockPrice !== undefined && previousPrice !== null && previousPrice !== 0) {
                priceChangePercent = ((d.stockPrice - previousPrice) / previousPrice) * 100;
            }
            return { ...d, previousPrice, priceChangePercent };
        });
    }, [chartData]);

    const transformedData = transformedDataWithChange.map((d) => ({
        time: formatTimeLabel(d.timestamp, timeFilter),
        timestamp: d.timestamp,
        timeValue: d.time.getTime(),
        sentimentScore: d.sentimentScore,
        stockPrice: d.stockPrice,
        priceChangePercent: d.priceChangePercent,
        epsType: d.epsType,
        commentCount: d.commentCount,
        isAfterMarket: d.isAfterMarket,
        premarketSentiment: d.premarketSentiment,
        postmarketSentiment: d.postmarketSentiment,
    }));

    const sentimentDataPoints = useMemo(() => {
        return transformedData.filter(d => d.sentimentScore !== null && d.sentimentScore !== undefined);
    }, [transformedData]);

    const echartsSentimentData = useMemo(() => {
        if (!sessionSentimentOverlay.includes('overall') && !sessionSentimentOverlay.includes('all')) return [];
        return transformedData
            .map(d => d.sentimentScore !== null ? [d.timeValue, d.sentimentScore] : null)
            .filter((d): d is [number, number] => d !== null);
    }, [transformedData, sessionSentimentOverlay]);

    const echartsPremarketData = useMemo(() => {
        if (!sessionSentimentOverlay.includes('premarket') && !sessionSentimentOverlay.includes('all')) return [];
        return transformedData
            .map(d => {
                const v = d.premarketSentiment;
                if (typeof v !== 'number' || Number.isNaN(v)) return null;
                return [d.timeValue, v] as [number, number];
            })
            .filter((d): d is [number, number] => d !== null);
    }, [transformedData, sessionSentimentOverlay]);

    const echartsPostmarketData = useMemo(() => {
        if (!sessionSentimentOverlay.includes('postmarket') && !sessionSentimentOverlay.includes('all')) return [];
        return transformedData
            .map(d => {
                const v = d.postmarketSentiment;
                if (typeof v !== 'number' || Number.isNaN(v)) return null;
                return [d.timeValue, v] as [number, number];
            })
            .filter((d): d is [number, number] => d !== null);
    }, [transformedData, sessionSentimentOverlay]);

    const echartsPriceData = useMemo(() => {
        return transformedData.map(d => {
            if (d.stockPrice === null) return null;
            return [
                d.timeValue,
                d.stockPrice,
                d.priceChangePercent ?? null,
                d.epsType ?? null,
                d.isAfterMarket ?? false,
            ] as [number, number, number | null, 'high' | 'low' | null, boolean];
        }).filter((d): d is [number, number, number | null, 'high' | 'low' | null, boolean] => d !== null);
    }, [transformedData]);

    const matchingTimestamps = useMemo(() => {
        return new Set(
            transformedData
                .filter(d => d.sentimentScore !== null && d.sentimentScore !== undefined && d.stockPrice !== null && d.stockPrice !== undefined)
                .map(d => d.timeValue)
        );
    }, [transformedData]);

    const sentimentRange = useMemo(() => {
        const sentimentValues = chartData.map(d => d.sentimentScore).filter((v): v is number => v !== null && v !== undefined);
        if (sentimentValues.length === 0) return { min: -1, max: 1 };
        // Force -1 to 1 based on user requirement
        return { min: -1, max: 1 };
    }, [chartData]);

    const priceRange = useMemo(() => {
        const priceValues = chartData.map(d => d.stockPrice).filter((v): v is number => v !== null && v !== undefined);
        if (priceValues.length === 0) return { min: 0, max: 100, interval: 20 };
        const min = Math.min(...priceValues);
        const max = Math.max(...priceValues);
        return getPriceAxisScale(min, max);
    }, [chartData]);

    const {
        data: events = [],
        isLoading: eventsLoading,
    } = useStocksEvents(stockId, !!stockId);

    // Event Data Calculation
    const echartsEventData = useMemo(() => {
        if (!events || events.length === 0 || !startDate) return [];

        const startTs = isToday && latestRealtimeDateKey
            ? new Date(`${latestRealtimeDateKey}T00:00:00`).getTime()
            : isToday
                ? startOfDay(new Date()).getTime()
                : new Date(startDate).getTime();
        const endTs = isToday && latestRealtimeDateKey
            ? new Date(`${latestRealtimeDateKey}T23:59:59.999`).getTime()
            : new Date(endDate).getTime();

        // 1. Filter and sort raw events
        const rawEvents = events
            .filter((e) => e.event_time)
            .map((e) => ({
                time: new Date(e.event_time as string),
                label: e.event_description || 'Event',
                description: e.event_description || '',
                source: e.event_source,
            }))
            .filter((e) => e.time.getTime() >= startTs && e.time.getTime() <= endTs + 86400000) // loose end buffer
            .sort((a, b) => a.time.getTime() - b.time.getTime());

        // 2. Group events by timestamp (or very close timestamp)
        const grouped: {
            time: Date;
            label: string;
            description: string;
            source?: string;
            count: number;
            events: typeof rawEvents;
        }[] = [];

        rawEvents.forEach((ev) => {
            const lastGroup = grouped[grouped.length - 1];
            // Check if same time (within 1 min)
            if (lastGroup && Math.abs(lastGroup.time.getTime() - ev.time.getTime()) < 60 * 1000) {
                lastGroup.events.push(ev);
                lastGroup.count += 1;
                lastGroup.label = `${lastGroup.count} Events`;
                lastGroup.description = 'Multiple events at this time';
            } else {
                grouped.push({
                    time: ev.time,
                    label: ev.label,
                    description: ev.description,
                    source: ev.source,
                    count: 1,
                    events: [ev],
                });
            }
        });

        // 3. Map to Price Coordinates
        // This is crucial for "On Price Line" feature. We need to find the price point that matches this event's time.
        // Since price points might not exist for every exact second, we match to Nearest Price Point.

        return grouped.map((group) => {
            // We need to look at 'chartData' (pre-transformation) or 'transformedData' to find price.
            // transformedData has 'timeValue' and 'stockPrice'.

            // Filter transformedData for valid prices
            const validPricePoints = transformedData.filter(d => d.stockPrice !== null && d.stockPrice !== undefined);

            if (validPricePoints.length === 0) return null;

            const nearest = isToday
                ? validPricePoints.reduce((prev, curr) => {
                    const prevDiff = Math.abs(prev.timeValue - group.time.getTime());
                    const currDiff = Math.abs(curr.timeValue - group.time.getTime());
                    return currDiff < prevDiff ? curr : prev;
                })
                : validPricePoints.find((p) => isSameDay(new Date(p.timeValue), group.time)) ??
                validPricePoints.reduce((prev, curr) => {
                    const prevDiff = Math.abs(prev.timeValue - group.time.getTime());
                    const currDiff = Math.abs(curr.timeValue - group.time.getTime());
                    return currDiff < prevDiff ? curr : prev;
                });

            // If the nearest point is too far away (e.g. > 24 hours), usually we shouldn't show it or show it on X axis?
            // But for 'Events on Price', it must be on price.
            // We'll trust the nearest logic for now.

            const xVal = nearest ? nearest.timeValue : group.time.getTime();
            const yVal = nearest ? nearest.stockPrice : 0; // If no price, 0 is bad, but fallback.

            if (yVal === null || yVal === undefined) return null;

            return {
                value: [xVal, yVal] as [number, number],
                label: group.label,
                description: group.description,
                count: group.count,
                events: group.events,
                source: group.source,
            };
        }).filter((item): item is NonNullable<typeof item> => item !== null);

    }, [events, startDate, endDate, transformedData, isToday, latestRealtimeDateKey]); // transformedData dependency ensures we have price points

    const isLoading = isFilteredLoading || (isToday ? isRealtimeLoading : isEodLoading) || isDbPriceLoading || (isLoadingGlobalSentiment && !hasActiveFilters && !filteredApiData) || eventsLoading;

    const isFetching = isFilteredFetching || isLoadingGlobalSentiment;

    return {
        transformedData,
        echartsSentimentData,
        echartsPremarketData,
        echartsPostmarketData,
        echartsPriceData,
        echartsEventData, // Export new data
        matchingTimestamps,
        sentimentRange,
        priceRange,
        isLoading,
        isFetching,
        filteredChatMessages,
        startDate,
        endDate,
        sentimentDataPoints,
        formatTimeLabel,
        currencyCode // Export currency code
    };
};

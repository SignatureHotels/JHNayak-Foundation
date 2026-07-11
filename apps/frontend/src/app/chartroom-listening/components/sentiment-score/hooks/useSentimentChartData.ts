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
import {
    transformHistoricalEodToChart,
    transformRealtimeToChart,
    type PriceChartPoint,
} from '../../../../insights/utils/price-chart-transforms';
import { getPriceAxisScale } from '../../../../insights/utils/price-formatting';
import {
    buildAfterMarketDataMap,
    buildNextMinutePricePointTime,
    buildTodayBaselinePoint,
    getLatestRealtimeRecord,
    getTodayEodCloseForDateKey,
    hasRealtimeRowsForDate,
    intradayCloseDiffersFromEod,
    mergeLatestRealtimePoint,
    mergeTodayEodClosePoint,
    resolveChartSessionDateKey,
} from '../../../../insights/utils/chart-price-helpers';
import {
    INTRADAY_LIVE_REFETCH_MS,
    buildSessionOpenDate,
} from '../../../../portfolio/utils/equityMarketSession';
import { shouldFetchDbPriceHistory } from '../../../../../utils/priceHistoryRetention';

/**
 * Sentiment is daily — use the YYYY-MM-DD calendar date only at local midnight.
 * Avoids UTC `T00:00:00Z` shifting the point to the previous local day.
 */
const toCalendarAnalyzedAt = (value: string): string => {
    const datePart = String(value).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
        const [y, m, d] = datePart.split('-').map(Number);
        return new Date(y, m - 1, d).toISOString();
    }
    const dt = new Date(value);
    if (Number.isNaN(dt.getTime())) return value;
    return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).toISOString();
};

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

    const {
        displayPrice: resolvedDisplayPrice,
        hasLiveIntraday: hasResolvedLiveIntraday,
        pollIntraday,
        sessionClose,
        sessionOpen,
        tradingDateKey,
        intradayLoading,
    } = useResolvedStockPriceDisplay(stockId, ticker);

    const { data: realtimeBySymbol, isLoading: isRealtimeLoading } =
        useRealtimePrices(mainSymbolList, Boolean(ticker) && mainSymbolList.length > 0, {
            refetchInterval: pollIntraday ? INTRADAY_LIVE_REFETCH_MS : false,
            refetchIntervalInBackground: false,
        });

    const currencyCode =
        metadata?.local_currency ?? effectiveMeta?.local_currency;

    const isTodayIncluded = useMemo(() => {
        if (!startDate || !endDate) return false;
        const now = new Date();
        const start = new Date(startDate);
        const end = new Date(endDate);
        return now >= start && now <= new Date(end.getTime() + 86400000);
    }, [startDate, endDate]);

    const { data: eodBySymbol = {}, isLoading: isEodLoading } =
        useHistoricalPriceEod(
            mainSymbolList,
            eodFetchDays,
            Boolean(ticker) && mainSymbolList.length > 0
        );

    const chartSessionDateKey = useMemo(
        () =>
            resolveChartSessionDateKey({
                realtimeBySymbol,
                eodBySymbol,
                symbol: effectiveMeta?.stock_ticker,
                tradingDateKey,
            }),
        [
            realtimeBySymbol,
            eodBySymbol,
            effectiveMeta?.stock_ticker,
            tradingDateKey,
        ]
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

    const lookbackDays = useMemo(() => {
        if (!startDate || !endDate) return 14;
        return (
            Math.ceil(
                (new Date(endDate).getTime() - new Date(startDate).getTime()) /
                86400000
            ) + 1
        );
    }, [startDate, endDate]);

    const fetchDbPriceHistory = shouldFetchDbPriceHistory(lookbackDays);

    const { data: dbPriceHistory = [], isLoading: isDbPriceLoading } =
        useStocksPriceDataHistory(
            stockId,
            { startDate, endDate },
            !!stockId && fetchDbPriceHistory
        );

    // After-Market data for price line
    const { data: afterMarketData } = useAfterMarketData(stockId, isToday);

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

    // Single shared source of truth: fetch the FULL window once from the
    // external filtered-sentiment API with NO server-side filters and WITH
    // messages. Using the exact same params as the Active Chatbox means React
    // Query serves both from ONE cache entry (a single network call), and the
    // bar counts below are computed from the very same messages the chatbox
    // shows — so the chart bars and the chatbox count always agree.
    const { data: filteredApiData, isLoading: isFilteredLoading, isFetching: isFilteredFetching } = useFilteredSentiment(
        stockId,
        dates,
        undefined, // no server-side filters -> shared cache with the chatbox
        true, // includeMessages -> bar counts derived from real messages
        false // keyword samples not needed here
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

    // Price series: match InsightsChart — FMP EOD/realtime spine; DB only when lookback ≤ 90 days.
    const priceDataToUse = useMemo((): PriceRow[] => {
        if (!effectiveMeta) return [];

        const stockTicker =
            effectiveMeta.stock_ticker || fallbackStockTicker || '';

        const mapPointsToRows = (points: PriceChartPoint[]): PriceRow[] =>
            points
                .filter((p) => typeof p.stock === 'number')
                .map((p) => ({
                    stock_id: stockId,
                    price_usd: p.stock as number,
                    captured_at: p.time.toISOString(),
                }));

        const startDateObj = startOfDay(new Date(startDate));

        const mergeRealtimeTail = (points: PriceChartPoint[]) => {
            if (!hasResolvedLiveIntraday || !stockTicker) return points;

            const latestRecord = getLatestRealtimeRecord(
                realtimeBySymbol,
                stockTicker
            );

            return latestRecord
                ? mergeLatestRealtimePoint(points, latestRecord, 'stock')
                : points;
        };

        const overrideWithDbHistory = (
            points: PriceChartPoint[]
        ): PriceChartPoint[] => {
            if (!fetchDbPriceHistory || !dbPriceHistory.length) return points;

            return points.map((point) => {
                const pDateStr = point.time.toISOString().split('T')[0];
                const match = dbPriceHistory.find((ph: any) => {
                    const phDate = ph.price_date || ph.captured_at;
                    return phDate && String(phDate).startsWith(pDateStr);
                });

                if (!match || match.price_local_curr == null) return point;

                const val =
                    typeof match.price_local_curr === 'number'
                        ? match.price_local_curr
                        : parseFloat(String(match.price_local_curr));

                if (!Number.isFinite(val)) return point;

                return { ...point, stock: val };
            });
        };

        const bootstrapFromDbHistory = (): PriceChartPoint[] => {
            if (!fetchDbPriceHistory || !dbPriceHistory.length) return [];

            return dbPriceHistory
                .map((ph: any) => {
                    const dateRaw = ph.price_date || ph.captured_at;
                    const valRaw = ph.price_local_curr;
                    if (!dateRaw || valRaw == null) return null;
                    const dt = new Date(dateRaw);
                    const val =
                        typeof valRaw === 'number'
                            ? valRaw
                            : parseFloat(String(valRaw));
                    if (Number.isNaN(dt.getTime()) || Number.isNaN(val)) return null;
                    if (dt < startDateObj) return null;
                    return {
                        time: dt,
                        stock: val,
                    } as PriceChartPoint;
                })
                .filter((p): p is PriceChartPoint => p !== null)
                .sort((a, b) => a.time.getTime() - b.time.getTime());
        };

        let allPoints: PriceChartPoint[] = [];

        if (isToday) {
            if (!chartSessionDateKey) return [];

            const filteredRawData: Record<string, RealTimePriceRecord[]> = {};
            Object.entries(realtimeBySymbol || {}).forEach(([sym, records]) => {
                if (Array.isArray(records)) {
                    filteredRawData[sym] = records.filter((record) =>
                        String(record.date || '').startsWith(chartSessionDateKey)
                    );
                }
            });

            const realtimePoints = transformRealtimeToChart(
                filteredRawData,
                effectiveMeta,
                0
            );

            const sessionStart = new Date(`${chartSessionDateKey}T00:00:00`);
            const marketOpen = buildSessionOpenDate(chartSessionDateKey, sessionOpen);

            let todayBaselinePoint: PriceChartPoint | undefined;

            if (fetchDbPriceHistory && dbPriceHistory.length > 0) {
                const latestDbClose = dbPriceHistory
                    .map((row: any) => {
                        const rawDate = row.price_date || row.captured_at;
                        const rawPrice =
                            row.price_local_curr ?? row.closing_price_local_curr;
                        if (!rawDate || rawPrice == null) return null;
                        const date = new Date(rawDate);
                        if (Number.isNaN(date.getTime()) || date >= sessionStart)
                            return null;
                        const price =
                            typeof rawPrice === 'number'
                                ? rawPrice
                                : parseFloat(String(rawPrice));
                        if (!Number.isFinite(price)) return null;
                        return { time: date, price };
                    })
                    .filter(
                        (item): item is { time: Date; price: number } => !!item
                    )
                    .sort((a, b) => b.time.getTime() - a.time.getTime())[0]?.price;

                if (latestDbClose !== undefined) {
                    todayBaselinePoint = buildTodayBaselinePoint(
                        'stock',
                        latestDbClose,
                        { time: marketOpen }
                    );
                }
            }

            if (!todayBaselinePoint) {
                const eodSeries = stockTicker ? eodBySymbol[stockTicker] ?? [] : [];
                const latestEodClose = [...eodSeries]
                    .map((row) => {
                        if (!row.date || row.close == null) return null;
                        const date = new Date(`${row.date}T00:00:00Z`);
                        if (Number.isNaN(date.getTime()) || date >= sessionStart)
                            return null;
                        const close =
                            typeof row.close === 'number'
                                ? row.close
                                : typeof row.close === 'string'
                                    ? parseFloat(row.close)
                                    : NaN;
                        if (!Number.isFinite(close)) return null;
                        return { time: date, price: close };
                    })
                    .filter(
                        (item): item is { time: Date; price: number } => !!item
                    )
                    .sort((a, b) => b.time.getTime() - a.time.getTime())[0]?.price;

                if (latestEodClose !== undefined) {
                    todayBaselinePoint = buildTodayBaselinePoint(
                        'stock',
                        latestEodClose,
                        { time: marketOpen }
                    );
                }
            }

            let basePoints = todayBaselinePoint
                ? [todayBaselinePoint, ...realtimePoints]
                : realtimePoints;

            const todayEodClose = getTodayEodCloseForDateKey(
                stockTicker ? eodBySymbol[stockTicker] : undefined,
                chartSessionDateKey
            );
            const latestIntradayRecord = stockTicker
                ? getLatestRealtimeRecord(realtimeBySymbol, stockTicker)
                : undefined;

            if (
                !pollIntraday &&
                todayEodClose !== undefined &&
                intradayCloseDiffersFromEod(
                    latestIntradayRecord?.close,
                    todayEodClose
                )
            ) {
                basePoints = mergeTodayEodClosePoint(
                    basePoints,
                    todayEodClose,
                    chartSessionDateKey,
                    sessionClose
                );
            } else if (!hasResolvedLiveIntraday && todayEodClose !== undefined) {
                const latestIntradayTime = realtimePoints
                    .filter((point) => typeof point.stock === 'number')
                    .sort((a, b) => a.time.getTime() - b.time.getTime())
                    .pop()?.time;
                const closeTime = buildNextMinutePricePointTime(
                    latestIntradayTime,
                    sessionStart
                );
                const todayClosePoint = buildTodayBaselinePoint(
                    'stock',
                    todayEodClose,
                    { time: closeTime }
                );
                const lastPoint = basePoints[basePoints.length - 1];
                if (
                    !lastPoint ||
                    todayClosePoint.time.getTime() > lastPoint.time.getTime()
                ) {
                    basePoints = [...basePoints, todayClosePoint];
                }
            }

            const latestStockRealtimeTime = stockTicker
                ? (realtimeBySymbol?.[stockTicker] ?? [])
                    .filter((record) =>
                        String(record.date || '').startsWith(chartSessionDateKey)
                    )
                    .map((record) =>
                        new Date(String(record.date).replace(' ', 'T'))
                    )
                    .filter((date) => !Number.isNaN(date.getTime()))
                    .sort((a, b) => a.getTime() - b.getTime())
                    .pop()
                : undefined;

            const sessionEnd = new Date(sessionStart);
            sessionEnd.setDate(sessionEnd.getDate() + 1);

            allPoints = basePoints
                .filter((p) => {
                    if (p.time < sessionStart || p.time >= sessionEnd) return false;
                    if (p.isEodClose) return !pollIntraday;
                    if (!latestStockRealtimeTime) return true;
                    return p.time <= latestStockRealtimeTime;
                })
                .sort((a, b) => a.time.getTime() - b.time.getTime());
        } else {
            const basePoints = transformHistoricalEodToChart(
                eodBySymbol,
                effectiveMeta,
                startDateObj
            );

            if (!fetchDbPriceHistory || !dbPriceHistory.length) {
                allPoints = mergeRealtimeTail(basePoints);
            } else if (basePoints.length === 0) {
                allPoints = mergeRealtimeTail(bootstrapFromDbHistory());
            } else {
                allPoints = mergeRealtimeTail(overrideWithDbHistory(basePoints));
            }
        }

        const resolvedPrice =
            typeof resolvedDisplayPrice === 'number'
                ? resolvedDisplayPrice
                : Number(resolvedDisplayPrice);

        const shouldApplyResolvedTail =
            (isToday &&
                Number.isFinite(resolvedPrice) &&
                resolvedPrice > 0) ||
            (!isToday &&
                isTodayIncluded &&
                (hasResolvedLiveIntraday ||
                    hasRealtimeRowsForDate(realtimeBySymbol, stockTicker)));

        if (
            shouldApplyResolvedTail &&
            Number.isFinite(resolvedPrice) &&
            resolvedPrice > 0 &&
            allPoints.length > 0
        ) {
            const lastIndex = allPoints.length - 1;
            allPoints = allPoints.map((point, index) =>
                index === lastIndex ? { ...point, stock: resolvedPrice } : point
            );
        }

        return mapPointsToRows(allPoints);
    }, [
        isToday,
        effectiveMeta,
        fallbackStockTicker,
        realtimeBySymbol,
        eodBySymbol,
        stockId,
        isTodayIncluded,
        dbPriceHistory,
        fetchDbPriceHistory,
        startDate,
        resolvedDisplayPrice,
        hasResolvedLiveIntraday,
        chartSessionDateKey,
        sessionClose,
        sessionOpen,
        pollIntraday,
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

        const startDateObj = isToday && chartSessionDateKey
            ? new Date(`${chartSessionDateKey}T00:00:00`)
            : new Date(startDate);
        const endDateObj = isToday && chartSessionDateKey
            ? new Date(`${chartSessionDateKey}T23:59:59.999`)
            : new Date(endDate);

        let sourceData: any[] = [];
        // let useSource = 'none';

        if (filteredApiData && filteredApiData.date_results) {
            // Per-day bar count = number of comments the Active Chatbox would
            // show for that day. We apply the SAME client-side predicate the
            // chatbox uses (sidebar filters + reaction filter + search) to the
            // SAME messages, so the bars and the chatbox count are identical.
            const search =
                ((activeFilters as any)?.searchQuery || '').toLowerCase();

            const messagePassesFilters = (msg: any): boolean => {
                if (!msg) return false;
                if (activeFilters) {
                    if (
                        activeFilters.countries.length > 0 &&
                        !activeFilters.countries.includes(msg.country || '')
                    )
                        return false;
                    if (
                        activeFilters.platforms.length > 0 &&
                        !activeFilters.platforms.includes(msg.platform || '')
                    )
                        return false;
                    if (
                        activeFilters.influencers.length > 0 &&
                        !activeFilters.influencers.includes(msg.message_author || '')
                    )
                        return false;
                    if (
                        activeFilters.chatRooms.length > 0 &&
                        !activeFilters.chatRooms.includes(msg.source_name || '')
                    )
                        return false;
                }
                if (reactionFilter && reactionFilter !== 'all') {
                    if (
                        !(msg.llm_sentiment_label || '')
                            .toLowerCase()
                            .includes(reactionFilter.toLowerCase())
                    )
                        return false;
                }
                if (search) {
                    const txt: any = msg.message_text;
                    const content =
                        typeof txt === 'string'
                            ? txt
                            : txt?.text_en || txt?.content || '';
                    if (
                        !content.toLowerCase().includes(search) &&
                        !(msg.message_author || '').toLowerCase().includes(search)
                    )
                        return false;
                }
                return true;
            };

            sourceData = filteredApiData.date_results.map((result: any) => {
                const msgs = Array.isArray(result.messages) ? result.messages : [];
                // When messages are present, count the filtered subset so bars
                // track the chatbox exactly. Only fall back to the API aggregate
                // when messages are unavailable for a day.
                const count =
                    msgs.length > 0
                        ? msgs.filter(messagePassesFilters).length
                        : reactionFilter === 'all'
                          ? result.total_messages || 0
                          : 0;
                return {
                    stock_id: stockId,
                    analyzed_at: toCalendarAnalyzedAt(result.date),
                    sentiment_score: result.avg_sentiment_score, // pre-calculated daily average
                    sentiment_label: result.sentiment_label,
                    analysis_description: 'Daily Average',
                    analyzed_by: 'LLM_AGGREGATED',
                    total_messages: count, // Bar count == chatbox count for the day
                    premarket_sentiment: result.premarket_sentiment ?? null,
                    postmarket_sentiment: result.postmarket_sentiment ?? null,
                    // Mock message fields
                    country: null,
                    platform: null,
                    source_url: null,
                    source_name: null,
                };
            });
        } else {
            // filteredApiData not available yet. Use the DB sentiment only for the
            // trend LINE. While the shared message fetch is still loading, suppress
            // its per-day volume so we never render a truncated bar fallback (the DB
            // aggregate's message counts lag the external API by several days).
            const normalizeDbRow = (d: any) => ({
                ...d,
                analyzed_at: d.analyzed_at
                    ? toCalendarAnalyzedAt(d.analyzed_at)
                    : d.analyzed_at,
                total_messages: isFilteredLoading ? 0 : d.total_messages,
            });
            sourceData = globalSentimentData.map(normalizeDbRow);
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
                    // Suppress truncated DB volume while the shared fetch loads.
                    total_messages: isFilteredLoading ? 0 : (msg as any).total_messages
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

        // Today: 15-min buckets. All other ranges: local calendar days only
        // (UTC ms flooring shifts IST/US midnights onto the previous date).
        const todayBucketMs = 1000 * 60 * 15;

        const toBucketTime = (date: Date): number => {
            if (isToday) {
                return Math.floor(date.getTime() / todayBucketMs) * todayBucketMs;
            }
            return new Date(
                date.getFullYear(),
                date.getMonth(),
                date.getDate()
            ).getTime();
        };

        const bucketTimestamp = (bucketTime: number): string =>
            new Date(bucketTime).toISOString();

        // Prefill timeline buckets
        if (isToday) {
            let iterTime = Math.floor(startDateObj.getTime() / todayBucketMs) * todayBucketMs;
            const endTime = endDateObj.getTime();
            while (iterTime <= endTime) {
                const timestamp = bucketTimestamp(iterTime);
                if (!dataMap.has(timestamp)) {
                    dataMap.set(timestamp, { timestamp });
                }
                iterTime += todayBucketMs;
            }
        } else {
            const iter = new Date(
                startDateObj.getFullYear(),
                startDateObj.getMonth(),
                startDateObj.getDate()
            );
            const endDay = toBucketTime(endDateObj);
            while (iter.getTime() <= endDay) {
                const timestamp = bucketTimestamp(iter.getTime());
                if (!dataMap.has(timestamp)) {
                    dataMap.set(timestamp, { timestamp });
                }
                iter.setDate(iter.getDate() + 1);
            }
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
            const bucketTime = toBucketTime(new Date(item.analyzed_at));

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
                    timestamp: bucketTimestamp(bucketTime),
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
                const bucketTime = toBucketTime(new Date(timestamp));
                const snapped = bucketTimestamp(bucketTime);
                targetEntry = dataMap.get(snapped);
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
        chartSessionDateKey,
        timeFilter,
        activeFilters,
        hasActiveFilters,
        filteredApiData,
        isFilteredLoading,
        globalSentimentData,
        isLoadingGlobalSentiment,
        reactionFilter
    ]);

    // Format time/date helper — non-today ranges are date-only (no time).
    const formatTimeLabel = (timestamp: string, filter: string): string => {
        const date = new Date(timestamp);
        if (filter === 'today') {
            const month = date.toLocaleString('en-US', { month: 'short' });
            const day = date.getDate();
            const hours = date.getHours().toString().padStart(2, '0');
            const minutes = date.getMinutes().toString().padStart(2, '0');
            return `${month} ${day}, ${hours}:${minutes}`;
        }
        const month = date.toLocaleString('en-US', { month: 'short' });
        const day = date.getDate();
        return `${month} ${day}`;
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

        const startTs = isToday && chartSessionDateKey
            ? new Date(`${chartSessionDateKey}T00:00:00`).getTime()
            : isToday
                ? startOfDay(new Date()).getTime()
                : new Date(startDate).getTime();
        const endTs = isToday && chartSessionDateKey
            ? new Date(`${chartSessionDateKey}T23:59:59.999`).getTime()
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

    }, [events, startDate, endDate, transformedData, isToday, chartSessionDateKey]); // transformedData dependency ensures we have price points

    const isLoading =
        isFilteredLoading ||
        (isToday ? isRealtimeLoading : isEodLoading) ||
        (fetchDbPriceHistory && isDbPriceLoading) ||
        (isLoadingGlobalSentiment && !hasActiveFilters && !filteredApiData) ||
        eventsLoading;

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

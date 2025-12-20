import { useMemo, useState, useEffect, useRef } from 'react';
import { Box, Typography, alpha } from '@mui/material';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { StocksSentimentAnalysis } from '@ef-workspace/shared-utility';
import { themeColors } from '../../../../theme/palette';
import { formatCurrency } from '../../../../utils';
import { useSentimentChartStyles } from './SentimentScore.styles';
import { useStocksSentimentAnalysis } from '../../../../api-hooks/chatroom-listening/useStocksSentimentAnalysis';
import { useChatroomStocksChatSentiments } from '../../../../api-hooks/chatroom-listening/useChatroomStocksChatSentiments';
import { getTimeRange } from '../../utils/dateFilters';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { RealTimePriceRecord } from '../../../../api/insights/insights';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import ChartLoadingSkeleton from './ChartLoadingSkeleton';
import ChartLegend from './ChartLegend';
import BarModal from './BarModal';
import CommentsBarOverlay from './CommentsBarOverlay';
import { useCommentsLineData } from '../../utils/useCommentsLineData';

interface SentimentChartProps {
  stockId: number;
  ticker?: string;
  timeFilter: string;
  reactionFilter: string;
  legendPosition?: 'bottom' | 'top-right' | 'none';
  onBarLikeClick?: (timestamp: string) => void;
  onBarDislikeClick?: (timestamp: string) => void;
  barFilterDate?: Date | null;
  barFilterType?: 'likes' | 'dislikes' | null;
  activeFilters?: {
    countries: string[];
    platforms: string[];
    chatRooms: string[];
  };
}

const SentimentChart = ({
  stockId,
  ticker,
  timeFilter,
  reactionFilter,
  legendPosition = 'bottom',
  onBarLikeClick,
  onBarDislikeClick,
  barFilterDate,
  barFilterType,
  activeFilters,
}: SentimentChartProps) => {
  const styles = useSentimentChartStyles();

  // Track animation state
  const [isAnimating, setIsAnimating] = useState(true);

  // Reset animation when filters change
  useEffect(() => {
    setIsAnimating(true);

    // Reset animation state after a delay
    const timer = setTimeout(() => {
      setIsAnimating(false);
    }, 1200); // Slightly longer than animation duration

    return () => clearTimeout(timer);
  }, [timeFilter, reactionFilter, stockId]);

  type PriceRow = {
    captured_at?: string | null;
    price_usd?: number | string | null;
  };

  // Calculate time range based on filter - recalculate when filter changes
  // This captures the exact moment and calculates backwards from NOW
  const { startDate, endDate } = useMemo(() => {
    return getTimeRange(timeFilter);
  }, [timeFilter]);

  const isToday = timeFilter === 'today';
  const eodDaysLookup: Record<string, number> = {
    'last-week': 7,
    'last-month': 30,
    'last-3-months': 90,
    'last-6-months': 180,
  };

  // Realtime price for today (use insights realtime proxy)
  const { data: realtimeBySymbol, isLoading: isRealtimeLoading } =
    useRealtimePrices(ticker ? [ticker] : [], Boolean(ticker) && isToday);

  // Historical EOD for non-today ranges
  const { data: eodBySymbol = {}, isLoading: isEodLoading } =
    useHistoricalPriceEod(
      ticker ? [ticker] : [],
      isToday ? undefined : eodDaysLookup[timeFilter],
      Boolean(ticker) && !isToday
    );

  // Prepare filters for API calls
  const sentimentFilters = useMemo(
    () => ({
      startDate,
      endDate,
      sentimentLabel: reactionFilter !== 'all' ? reactionFilter : undefined,
    }),
    [startDate, endDate, reactionFilter]
  );

  // Fetch sentiment data with filters applied at API level (Global View)
  const { data: globalSentimentData = [], isLoading: isLoadingGlobalSentiment } =
    useStocksSentimentAnalysis(stockId, sentimentFilters);

  const { data: chatMessages = [], isLoading: isLoadingComments } =
    useChatroomStocksChatSentiments(stockId);

  // Filter chatMessages based on activeFilters
  const filteredChatMessages = useMemo(() => {
    let filtered = [...chatMessages];
    if (activeFilters) {
      if (activeFilters.countries.length > 0) {
        filtered = filtered.filter((m) =>
          activeFilters.countries.includes(m.country || '')
        );
      }
      if (activeFilters.platforms.length > 0) {
        filtered = filtered.filter((m) =>
          activeFilters.platforms.includes(m.platform || '')
        );
      }
      if (activeFilters.chatRooms.length > 0) {
        // Filter by source_url or source_name
        filtered = filtered.filter((m) =>
          activeFilters.chatRooms.some(
            (room) =>
              (m.source_url && m.source_url.includes(room)) ||
              (m.source_name && m.source_name.includes(room))
          )
        );
      }
    }
    return filtered;
  }, [chatMessages, activeFilters]);

  // Determine if we should use derived data (filtered) or global API data
  const hasActiveFilters = useMemo(() => {
    if (!activeFilters) return false;
    return (
      activeFilters.countries.length > 0 ||
      activeFilters.platforms.length > 0 ||
      activeFilters.chatRooms.length > 0
    );
  }, [activeFilters]);

  // Choose price source: realtime for today, history otherwise
  const priceDataToUse = useMemo(() => {
    if (isToday && ticker) {
      // Check if realtime data exists for this ticker
      const rt: RealTimePriceRecord[] = realtimeBySymbol?.[ticker] || [];
      if (Array.isArray(rt) && rt.length > 0) {
        return rt.map((r) => ({
          stock_id: stockId,
          price_usd: r.close,
          captured_at: r.date || new Date().toISOString(), // Fallback to current time if date is missing
        }));
      }
      // If no realtime data, try to use EOD as fallback for today
      const eod = eodBySymbol[ticker || ''];
      if (Array.isArray(eod) && eod.length > 0) {
        return eod.map((row) => ({
          stock_id: stockId,
          price_usd: row.close,
          captured_at: `${row.date}T00:00:00Z`,
        }));
      }
    } else {
      // For non-today filters, use EOD data
      const eod = eodBySymbol[ticker || ''];
      if (Array.isArray(eod) && eod.length > 0) {
        return eod.map((row) => ({
          stock_id: stockId,
          price_usd: row.close,
          captured_at: `${row.date}T00:00:00Z`,
        }));
      }
    }
    return [];
  }, [isToday, ticker, realtimeBySymbol, eodBySymbol, stockId]);

  // Merge API data - filter by date range as safety measure (API should filter, but ensure client-side too)
  const chartData = useMemo(() => {
    // Verify we have required data
    if (
      !stockId ||
      (!hasActiveFilters && isLoadingGlobalSentiment) ||
      (isToday ? isRealtimeLoading : isEodLoading)
    ) {
      return [];
    }

    // Parse date range for filtering
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);

    let finalSentimentData: StocksSentimentAnalysis[] = [];

    if (hasActiveFilters) {
      // USE DERIVED DATA: When filters are active
      finalSentimentData = filteredChatMessages
        .filter((msg) => {
          if (!msg.analyzed_at || msg.llm_sentiment_score === null || msg.llm_sentiment_score === undefined) {
            return false;
          }
          // Filter by reaction filter if set
          if (reactionFilter !== 'all' && msg.llm_sentiment_label?.toLowerCase() !== reactionFilter) {
            return false;
          }
          return true;
        })
        .map((msg) => ({
          stock_id: msg.stock_id,
          analyzed_at: msg.analyzed_at!,
          sentiment_score: msg.llm_sentiment_score!,
          sentiment_label: msg.llm_sentiment_label || 'neutral',
          analysis_description: msg.llm_explanation || '',
          analyzed_by: 'LLM',
        }));
    } else {
      // USE GLOBAL API DATA: When no filters are active (Smoother/Default view)
      finalSentimentData = globalSentimentData;
    }

    // Filter sentiment data by date range and validate
    const validSentiment = finalSentimentData.filter(
      (item: StocksSentimentAnalysis) => {
        if (
          !item.analyzed_at ||
          item.sentiment_score === null ||
          item.sentiment_score === undefined
        ) {
          return false;
        }

        // Ensure data is within the selected date range
        const analyzedDate = new Date(item.analyzed_at);
        if (isNaN(analyzedDate.getTime())) return false;

        // Check if date is within range (inclusive)
        return analyzedDate >= startDateObj && analyzedDate <= endDateObj;
      }
    );

    // For "today" filter, be more lenient with realtime data - accept any data from today or fallback to latest available
    // First, identify the unique dates present in the data to see if we need a fallback
    const availablePriceDates = priceDataToUse
      .map(p => p.captured_at ? new Date(p.captured_at).toDateString() : null)
      .filter((d): d is string => d !== null);


    // If we have data but none of it is strictly "today", we might be in a weekend fallback scenario
    // In that case, we should accept the data that IS available

    const validPrice = priceDataToUse.filter((item: PriceRow) => {
      if (
        !item.captured_at ||
        item.price_usd === null ||
        item.price_usd === undefined
      ) {
        return false;
      }

      const capturedDate = new Date(item.captured_at);
      if (isNaN(capturedDate.getTime())) return false;

      // For "today" (now "1 Day") filter with realtime data
      if (isToday) {
        // If we found available dates, use the latest one to ensure we only show 1 day of data
        if (availablePriceDates.length > 0) {
          // Parse dates to compare timestamps properly
          const timestamps = priceDataToUse
            .map(p => p.captured_at ? new Date(p.captured_at).getTime() : 0)
            .filter(t => t > 0);

          if (timestamps.length > 0) {
            const maxTimestamp = Math.max(...timestamps);
            const latestDate = new Date(maxTimestamp);
            latestDate.setHours(0, 0, 0, 0);

            // Filter item
            const itemDate = new Date(capturedDate);
            itemDate.setHours(0, 0, 0, 0);

            return itemDate.getTime() === latestDate.getTime();
          }
        }
        return true;
      }

      // For other filters, use strict date range matching
      return capturedDate >= startDateObj && capturedDate <= endDateObj;
    });

    // Create a map to store all data points by their timestamp
    // We'll include ALL timestamps from both sentiment and price data
    // If timestamps match, merge them; otherwise create separate entries
    const dataMap = new Map<
      string,
      {
        sentiment?: StocksSentimentAnalysis;
        price?: PriceRow;
        timestamp: string;
      }
    >();

    // Add all sentiment data points with their actual timestamps (analyzed_at)
    validSentiment.forEach((item: StocksSentimentAnalysis) => {
      if (!item.analyzed_at) return;
      const timestamp = item.analyzed_at;
      const existing = dataMap.get(timestamp);
      if (existing) {
        // Merge with existing entry
        existing.sentiment = item;
      } else {
        // Create new entry
        dataMap.set(timestamp, {
          timestamp,
          sentiment: item,
        });
      }
    });

    // Add all price data points with their actual timestamps (captured_at)
    // If timestamp matches exactly with sentiment, merge; otherwise create new entry
    validPrice.forEach((item: PriceRow) => {
      if (!item.captured_at) return;
      const timestamp = item.captured_at;
      const existing = dataMap.get(timestamp);
      if (existing) {
        // Merge with existing entry (might have sentiment data)
        existing.price = item;
      } else {
        // Create new entry for price-only data point
        dataMap.set(timestamp, {
          timestamp,
          price: item,
        });
      }
    });

    // Convert to array, using API types directly
    // Each entry can have sentiment, price, or both
    // This ensures both lines can be drawn independently
    return Array.from(dataMap.values())
      .map((data) => {
        // Convert sentiment_score to number (handle string values from API)
        let sentimentScore: number | null = null;
        if (
          data.sentiment?.sentiment_score !== undefined &&
          data.sentiment.sentiment_score !== null
        ) {
          const score = data.sentiment.sentiment_score;
          sentimentScore =
            typeof score === 'string' ? parseFloat(score) : Number(score);
          if (isNaN(sentimentScore)) sentimentScore = null;
        }

        // Convert price_usd to number (handle string values from API)
        let stockPrice: number | null = null;
        if (
          data.price?.price_usd !== undefined &&
          data.price.price_usd !== null
        ) {
          const price = data.price.price_usd;
          stockPrice =
            typeof price === 'string' ? parseFloat(price) : Number(price);
          if (isNaN(stockPrice)) stockPrice = null;
        }

        // Extract EPS information from sentiment analysis description
        let epsType: 'high' | 'low' | null = null;
        if (data.sentiment?.analysis_description) {
          const description = data.sentiment.analysis_description.toLowerCase();
          if (description.includes('high eps')) {
            epsType = 'high';
          } else if (description.includes('low eps')) {
            epsType = 'low';
          }
        }

        return {
          timestamp: data.timestamp,
          time: new Date(data.timestamp),
          sentimentScore,
          stockPrice,
          epsType,
        };
      })
      .sort((a, b) => a.time.getTime() - b.time.getTime());
  }, [
    stockId,
    priceDataToUse,
    startDate,
    endDate,
    isEodLoading,
    isRealtimeLoading,
    isToday,
    filteredChatMessages,
    reactionFilter,
  ]);

  // Calculate Y-axis ranges
  // Left Y-axis: Sentiment Score range (-1 to 1, or dynamic based on data)
  const sentimentRange = useMemo(() => {
    const sentimentValues = chartData
      .map((d) => d.sentimentScore)
      .filter((v): v is number => v !== null && v !== undefined);

    if (sentimentValues.length === 0) {
      return { min: -1, max: 1 }; // Default range
    }

    const min = Math.min(...sentimentValues);
    const max = Math.max(...sentimentValues);
    const padding = (max - min) * 0.1 || 0.2; // 10% padding

    // Ensure range includes -1 to 1 if data spans that range, otherwise use data range
    const calculatedMin = Math.min(-1, Math.floor(min - padding));
    const calculatedMax = Math.max(1, Math.ceil(max + padding));

    return {
      min: calculatedMin,
      max: calculatedMax,
    };
  }, [chartData]);

  // Right Y-axis: Stock Price range (min to max dollar values for the stock)
  const priceRange = useMemo(() => {
    const priceValues = chartData
      .map((d) => d.stockPrice)
      .filter((v): v is number => v !== null && v !== undefined);

    if (priceValues.length === 0) {
      return { min: 0, max: 100 }; // Default range
    }

    const min = Math.min(...priceValues);
    const max = Math.max(...priceValues);
    const padding = (max - min) * 0.1 || 1; // 10% padding

    return {
      min: Math.max(0, Math.floor(min - padding)),
      max: Math.ceil(max + padding),
    };
  }, [chartData]);

  // Format time/date for X-axis based on time filter
  const formatTimeLabel = (timestamp: string, filter: string): string => {
    const date = new Date(timestamp);

    switch (filter) {
      case 'today': {
        // Show time only (HH:MM) - strictly time, date is in tooltip
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
      }

      case 'last-week': {
        // Show date only (MMM d)
        const month = date.toLocaleString('en-US', { month: 'short' });
        const day = date.getDate();
        return `${month} ${day}`;
      }

      case 'last-month': {
        // Show date (MMM d)
        const monthShort = date.toLocaleString('en-US', { month: 'short' });
        const monthDay = date.getDate();
        return `${monthShort} ${monthDay}`;
      }

      case 'last-3-months': {
        // Show month and day (MMM d)
        const month3 = date.toLocaleString('en-US', { month: 'short' });
        const day3 = date.getDate();
        return `${month3} ${day3}`;
      }

      case 'last-6-months': {
        // Show month and year (MMM yyyy) or just month if same year
        const month6 = date.toLocaleString('en-US', { month: 'short' });
        const year6 = date.getFullYear();
        const currentYear = new Date().getFullYear();
        return year6 === currentYear ? month6 : `${month6} ${year6}`;
      }

      default: {
        // Default to time format
        const defaultHours = date.getHours().toString().padStart(2, '0');
        const defaultMinutes = date.getMinutes().toString().padStart(2, '0');
        return `${defaultHours}:${defaultMinutes}`;
      }
    }
  };

  // Calculate percentage change for each data point
  // Compare current price with previous valid price
  const transformedDataWithChange = useMemo(() => {
    return chartData.map((d, index) => {
      // Find the previous valid stock price
      let previousPrice: number | null = null;
      for (let i = index - 1; i >= 0; i--) {
        if (
          chartData[i].stockPrice !== null &&
          chartData[i].stockPrice !== undefined
        ) {
          previousPrice = chartData[i].stockPrice;
          break;
        }
      }

      // Calculate percentage change if we have both current and previous prices
      let priceChangePercent: number | null = null;
      if (
        d.stockPrice !== null &&
        d.stockPrice !== undefined &&
        previousPrice !== null &&
        previousPrice !== 0
      ) {
        priceChangePercent =
          ((d.stockPrice - previousPrice) / previousPrice) * 100;
      }

      return {
        ...d,
        previousPrice,
        priceChangePercent,
      };
    });
  }, [chartData]);

  // Transform data for chart
  // Format time label for X-axis display, keep timestamp for reference
  // Ensure all numeric values are properly converted
  const transformedData = transformedDataWithChange.map((d) => ({
    time: formatTimeLabel(d.timestamp, timeFilter), // Formatted label for X-axis
    timestamp: d.timestamp,
    timeValue: d.time.getTime(), // Numeric timestamp for sorting
    // Ensure numbers (not strings) - already converted in chartData, but double-check
    sentimentScore:
      d.sentimentScore !== null && d.sentimentScore !== undefined
        ? Number(d.sentimentScore)
        : null,
    stockPrice:
      d.stockPrice !== null && d.stockPrice !== undefined
        ? Number(d.stockPrice)
        : null,
    priceChangePercent:
      d.priceChangePercent !== null && d.priceChangePercent !== undefined
        ? Number(d.priceChangePercent)
        : null,
    epsType: d.epsType || null,
  }));

  // Filter data points that have sentiment score (bars only appear where sentiment exists)
  const sentimentDataPoints = useMemo(() => {
    return transformedData.filter(
      (d) => d.sentimentScore !== null && d.sentimentScore !== undefined
    );
  }, [transformedData]);

  // Note: We now use ALL sentiment data points for bars (not downsampled)
  // This ensures bars align with every sentiment score recorded point

  // Prepare data for ECharts - format as [x, y] pairs for each series
  // Store additional data in the array for tooltip access
  const echartsSentimentData = useMemo(() => {
    return transformedData
      .map((d) =>
        d.sentimentScore !== null ? [d.time, d.sentimentScore] : null
      )
      .filter((d): d is [string, number] => d !== null);
  }, [transformedData]);

  // Store price data with additional info for tooltip
  const echartsPriceData = useMemo(() => {
    return transformedData
      .map((d) => {
        if (d.stockPrice === null) return null;
        // Store as [x, y, changePercent, epsType] - ECharts will use [x, y] for rendering
        return [
          d.time,
          d.stockPrice,
          d.priceChangePercent ?? null,
          d.epsType ?? null,
        ] as [string, number, number | null, 'high' | 'low' | null];
      })
      .filter(
        (d): d is [string, number, number | null, 'high' | 'low' | null] =>
          d !== null
      );
  }, [transformedData]);

  // Create a set of timestamps where both sentiment and price exist
  const matchingTimestamps = useMemo(() => {
    return new Set(
      transformedData
        .filter(
          (d) =>
            d.sentimentScore !== null &&
            d.sentimentScore !== undefined &&
            d.stockPrice !== null &&
            d.stockPrice !== undefined
        )
        .map((d) => d.time)
    );
  }, [transformedData]);

  // Use custom hook for comments line data processing
  const { echartsCommentsData, commentsRange } = useCommentsLineData(
    filteredChatMessages,
    transformedData,
    startDate,
    endDate
  );

  // Prepare bar data for ECharts - bars positioned at baseline with fixed height
  // Only show bars where sentiment score changes (increases or decreases)
  // Bars have equal fixed height, not extending to sentiment score value
  const echartsBarData = useMemo(() => {
    if (sentimentDataPoints.length === 0) return [];

    const bars: Array<[string, number, number]> = [];
    // Dynamic height based on range (15% of total range)
    const rangeHeight = sentimentRange.max - sentimentRange.min;
    const fixedBarHeight = rangeHeight * 0.15;

    // Check each point to see if sentiment changed from previous point
    for (let i = 0; i < sentimentDataPoints.length; i++) {
      const current = sentimentDataPoints[i];
      if (
        current.sentimentScore === null ||
        current.sentimentScore === undefined
      ) {
        continue;
      }

      // First point always shows a bar, or if sentiment changed from previous point
      let shouldShowBar = false;
      if (i === 0) {
        shouldShowBar = true;
      } else {
        const previous = sentimentDataPoints[i - 1];
        if (
          previous.sentimentScore !== null &&
          previous.sentimentScore !== undefined &&
          previous.sentimentScore !== current.sentimentScore
        ) {
          shouldShowBar = true;
        }
      }

      if (shouldShowBar) {
        // Bar positioned from baseline (sentimentRange.min) with dynamic height
        const base = sentimentRange.min;
        const top = base + fixedBarHeight; // Fixed height above baseline
        bars.push([current.time, base, top]);
      }
    }

    return bars;
  }, [sentimentDataPoints, sentimentRange]);

  // ECharts option configuration
  const chartOptions: EChartsOption = useMemo(() => {
    return {
      backgroundColor: 'transparent',
      animation: true,
      animationDuration: 1000,
      animationEasing: 'cubicOut',
      grid: {
        left: '3%',
        right: '1%',
        top: '8%',
        bottom: '5%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: transformedData.map((d) => d.time),
        axisLabel: {
          color: alpha(themeColors.white, 0.7),
          fontSize: 12,
        },
        axisLine: {
          lineStyle: {
            color: alpha(themeColors.white, 0.1),
          },
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: alpha(themeColors.white, 0.1),
            type: 'dashed',
            dashOffset: 4,
          },
        },
      },
      yAxis: [
        {
          type: 'value',
          name: 'Sentiment Score',
          position: 'left',
          min: sentimentRange.min,
          max: sentimentRange.max,
          axisLabel: {
            color: alpha(themeColors.white, 0.7),
            fontSize: 12,
          },
          axisLine: {
            lineStyle: {
              color: alpha(themeColors.white, 0.1),
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: alpha(themeColors.white, 0.1),
              type: 'dashed',
              dashOffset: 4,
            },
          },
        },
        {
          type: 'value',
          name: 'Stock Price',
          position: 'right',
          min: priceRange.min,
          max: priceRange.max,
          axisLabel: {
            color: alpha(themeColors.white, 0.7),
            fontSize: 12,
            formatter: (value: number) => formatCurrency(value, 0),
          },
          axisLine: {
            lineStyle: {
              color: alpha(themeColors.white, 0.1),
            },
          },
          splitLine: {
            show: false,
          },
        },
        {
          type: 'value',
          name: 'Comments',
          show: false,
          position: 'right',
          offset: 60, // Offset to avoid overlap with price axis
          min: commentsRange.min,
          max: commentsRange.max,
          axisLabel: {
            color: alpha(themeColors.white, 0.7),
            fontSize: 12,
            formatter: (value: number) => Math.round(value).toString(),
          },
          axisLine: {
            lineStyle: {
              color: alpha(themeColors.white, 0.1),
            },
          },
          splitLine: {
            show: false,
          },
        },
      ],
      tooltip: {
        trigger: 'axis',
        backgroundColor: themeColors.black,
        borderColor: alpha(themeColors.white, 0.1),
        borderWidth: 1,
        textStyle: {
          color: themeColors.white,
        },
        axisPointer: {
          type: 'line',
          lineStyle: {
            type: 'solid',
            color: themeColors.white,
            width: 1,
          },
        },
        formatter: (params: unknown) => {
          if (!Array.isArray(params)) return '';
          const sentimentParam = params.find(
            (p: { seriesName?: string }) => p.seriesName === 'Sentiment Score'
          ) as { value?: [string, number] } | undefined;
          const priceParam = params.find(
            (p: { seriesName?: string }) => p.seriesName === 'Stock Price'
          ) as
            | {
              value?: [string, number, number | null, 'high' | 'low' | null];
            }
            | undefined;
          const commentsParam = params.find(
            (p: { seriesName?: string }) => p.seriesName === 'Comments'
          ) as { value?: [string, number] } | undefined;

          let content = '';

          // Add date header to tooltip
          if (params.length > 0 && params[0].axisValue) {
            const axisTime = params[0].axisValue;
            const dataPoint = transformedData.find((d) => d.time === axisTime);
            if (dataPoint) {
              const dateStr = dataPoint.time.includes(' ') || !isToday
                ? '' // Already has date in axis label (for historical) or we just want time for today? 
                : new Date(dataPoint.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

              // If it's today (1 Day view) showing time only, add the date header
              // Or even better, just always show the full formatted date/time header
              const fullDateLabel = new Date(dataPoint.timestamp).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
              });
              content += `<strong>${fullDateLabel}</strong><br/>`;
            }
          }

          if (sentimentParam?.value) {
            const value = sentimentParam.value[1];
            if (value !== null && value !== undefined) {
              content += `Sentiment Score: ${value.toFixed(2)}<br/>`;
            }
          }
          if (priceParam?.value) {
            const price = priceParam.value[1];
            const changePercent = priceParam.value[2];
            const epsType = priceParam.value[3];

            if (price !== null && price !== undefined) {
              const priceFormatted = formatCurrency(price, 2);
              content += `Stock Price: ${priceFormatted}`;

              if (epsType) {
                const epsLabel = epsType === 'high' ? 'High EPS' : 'Low EPS';
                content = `${epsLabel}<br/>${content}`;
              }

              if (changePercent !== null && changePercent !== undefined) {
                const changeType = changePercent >= 0 ? 'Increase' : 'Decrease';
                content += `<br/>${changeType} of ${Math.abs(
                  changePercent
                ).toFixed(2)}% in stock`;
              }
            }
          }
          if (commentsParam?.value) {
            const time = commentsParam.value[0];
            const totalCount = commentsParam.value[1];

            // Calculate filtered count if bar filter is active
            let displayCount = totalCount;
            if (barFilterDate && barFilterType && time) {
              // Check if this time point matches the bar filter date
              const tooltipDate = transformedData.find((d) => d.time === time);
              if (tooltipDate) {
                const tooltipTimestamp = new Date(tooltipDate.timestamp);
                const filterDate = new Date(barFilterDate);

                // Normalize both dates to start of day for comparison
                tooltipTimestamp.setHours(0, 0, 0, 0);
                filterDate.setHours(0, 0, 0, 0);

                // If dates match, calculate filtered count
                if (tooltipTimestamp.getTime() === filterDate.getTime()) {
                  const filteredMessages = chatMessages.filter((m) => {
                    if (!m.analyzed_at) return false;
                    const messageDate = new Date(m.analyzed_at);
                    messageDate.setHours(0, 0, 0, 0);
                    return messageDate.getTime() === filterDate.getTime();
                  });

                  // Count based on filter type
                  if (barFilterType === 'likes') {
                    displayCount = filteredMessages.filter(
                      (m) => (m.count_likes || 0) > 0
                    ).length;
                  } else if (barFilterType === 'dislikes') {
                    displayCount = filteredMessages.filter(
                      (m) => (m.count_dislikes || 0) > 0
                    ).length;
                  } else {
                    displayCount = filteredMessages.length;
                  }
                }
              }
            }

            if (displayCount !== null && displayCount !== undefined) {
              content += `<br/>Comments: ${displayCount}`;
            }
          }
          return content || 'No data';
        },
      },
      series: [
        {
          name: 'Sentiment Score',
          type: 'line',
          data: echartsSentimentData.map((point) => {
            const [time] = point;
            const isMatching = matchingTimestamps.has(time);
            return {
              value: point,
              symbol: isMatching ? 'circle' : 'none',
              symbolSize: isMatching ? 14 : 0,
              itemStyle: isMatching
                ? {
                  color: themeColors.lightBlue,
                  borderColor: themeColors.white,
                  borderWidth: 2,
                }
                : undefined,
            };
          }),
          yAxisIndex: 0,
          lineStyle: {
            color: themeColors.lightBlue,
            width: 2,
          },
          smooth: true,
          animation: true,
          animationDuration: 2500,
          animationEasing: 'cubicOut',
          // Progressive rendering for smooth line drawing
          progressive: 400,
          progressiveThreshold: 3000,
        },
        {
          name: 'Stock Price',
          type: 'line',
          data: echartsPriceData.map((point) => {
            const [time] = point;
            const isMatching = matchingTimestamps.has(time);
            return {
              value: point,
              symbol: isMatching ? 'circle' : 'none',
              symbolSize: isMatching ? 14 : 0,
              itemStyle: isMatching
                ? {
                  color: themeColors.warning,
                  borderColor: themeColors.white,
                  borderWidth: 2,
                }
                : undefined,
            };
          }),
          yAxisIndex: 1,
          lineStyle: {
            color: themeColors.white,
            width: 2,
          },
          smooth: true,
          animation: true,
          animationDuration: 2500,
          animationEasing: 'cubicOut',
          animationDelay: 300,
          // Progressive rendering for smooth line drawing
          progressive: 400,
          progressiveThreshold: 3000,
        },
        // Note: Bars are rendered using CommentsBarOverlay component
        // ECharts doesn't support per-bar base values, so we use a custom overlay
        // Comments line series
        {
          name: 'Comments',
          type: 'line',
          data: echartsCommentsData,
          symbol: 'none', // Remove all dots from comments line
          yAxisIndex: 2, // Use comments axis (third Y-axis)
          lineStyle: {
            color: themeColors.green,
            width: 2,
            opacity: 0, // Make comments line transparent
          },
          smooth: true,
          animation: true,
          animationDuration: 2500,
          animationEasing: 'cubicOut',
          animationDelay: 600,
          // Progressive rendering for smooth line drawing
          progressive: 400,
          progressiveThreshold: 3000,
          tooltip: {
            formatter: (params: unknown) => {
              if (Array.isArray(params)) {
                const param = params.find(
                  (p: { seriesName?: string }) => p.seriesName === 'Comments'
                ) as { value?: [string, number] } | undefined;
                if (param?.value) {
                  return `Comments: ${param.value[1]}`;
                }
              }
              return '';
            },
          },
        },
      ],
    };
  }, [
    transformedData,
    echartsSentimentData,
    echartsPriceData,
    echartsCommentsData,
    matchingTimestamps,
    sentimentRange,
    priceRange,
    commentsRange,
    barFilterDate,
    barFilterType,
    chatMessages,
  ]);

  const chartRef = useRef<ReactECharts>(null);
  const [selectedBarIndex, setSelectedBarIndex] = useState<number | null>(null);
  const [selectedBarTime, setSelectedBarTime] = useState<string | null>(null);

  // Add loading overlay for smoother animation experience
  if (
    isAnimating &&
    (isLoadingComments ||
      (isToday ? isRealtimeLoading : isEodLoading))
  ) {
    return <ChartLoadingSkeleton isAnimating={isAnimating} />;
  }

  if (
    isLoadingComments ||
    (isToday ? isRealtimeLoading : isEodLoading)
  ) {
    return (
      <Box sx={styles.container}>
        <Box sx={styles.chartContainer}>
          <Typography variant="body2" sx={styles.loadingText}>
            Loading chart data...
          </Typography>
        </Box>
      </Box>
    );
  }

  if (chartData.length === 0) {
    return (
      <Box sx={styles.container}>
        <Box sx={styles.chartContainer}>
          <Typography variant="body2" sx={styles.loadingText}>
            No data available for the selected time period
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={styles.container}>
      <Box sx={styles.getChartContainerAnimated(isAnimating)}>
        <style>{`
          ${styles.chartStyles}
        `}</style>

        <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
          <ReactECharts
            ref={chartRef}
            option={chartOptions}
            style={{ width: '100%', height: '100%', minHeight: '400px' }}
            opts={{ renderer: 'svg', locale: 'en' }}
            notMerge={true}
            lazyUpdate={false}
            onEvents={{
              click: (params: {
                seriesName?: string;
                dataIndex?: number;
                name?: string;
              }) => {
                // Handle bar clicks will be handled by overlay
              },
            }}
          />
          {/* Custom bar overlay for baseline */}
          <CommentsBarOverlay
            barData={echartsBarData}
            timeLabels={transformedData.map((d) => d.time)}
            chartRef={chartRef}
            onBarClick={(time: string) => {
              setSelectedBarTime(time);
              // Find the bar in all sentiment data points (not downsampled)
              const idx = sentimentDataPoints.findIndex((d) => d.time === time);
              if (idx >= 0) {
                setSelectedBarIndex(idx);
              }
            }}
          />
        </Box>
      </Box>

      <ChartLegend isAnimating={isAnimating} legendPosition={legendPosition} />

      {/* Bar Modal */}
      {selectedBarIndex !== null &&
        selectedBarTime &&
        sentimentDataPoints[selectedBarIndex] && (
          <BarModal
            open={selectedBarIndex !== null}
            onClose={() => {
              setSelectedBarIndex(null);
              setSelectedBarTime(null);
            }}
            onLike={() => {
              const dataPoint = sentimentDataPoints[selectedBarIndex];
              if (dataPoint.timestamp && onBarLikeClick) {
                onBarLikeClick(dataPoint.timestamp);
              }
              setSelectedBarIndex(null);
              setSelectedBarTime(null);
            }}
            onDislike={() => {
              const dataPoint = sentimentDataPoints[selectedBarIndex];
              if (dataPoint.timestamp && onBarDislikeClick) {
                onBarDislikeClick(dataPoint.timestamp);
              }
              setSelectedBarIndex(null);
              setSelectedBarTime(null);
            }}
            timestamp={selectedBarTime}
          />
        )}
    </Box>
  );
};

export default SentimentChart;

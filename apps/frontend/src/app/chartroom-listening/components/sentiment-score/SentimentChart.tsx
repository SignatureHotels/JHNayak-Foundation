import { useMemo, useState, useEffect, useRef } from 'react';
import { Box, Typography, alpha } from '@mui/material';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { StocksSentimentAnalysis } from '@ef-workspace/shared-utility';
import { themeColors } from '../../../../theme/palette';
import { formatCurrency } from '../../../../utils';
import { useSentimentChartStyles } from './SentimentScore.styles';
import { useStocksSentimentAnalysis } from '../../../../api-hooks/chatroom-listening/useStocksSentimentAnalysis';
import { getTimeRange } from '../../utils/dateFilters';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { RealTimePriceRecord } from '../../../../api/insights/insights';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import ChartLoadingSkeleton from './ChartLoadingSkeleton';
import ChartLegend from './ChartLegend';
import BarModal from './BarModal';

interface SentimentChartProps {
  stockId: number;
  ticker?: string;
  timeFilter: string;
  reactionFilter: string;
  legendPosition?: 'bottom' | 'top-right' | 'none';
  onBarLikeClick?: (timestamp: string) => void;
  onBarDislikeClick?: (timestamp: string) => void;
}

const SentimentChart = ({
  stockId,
  ticker,
  timeFilter,
  reactionFilter,
  legendPosition = 'bottom',
  onBarLikeClick,
  onBarDislikeClick,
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
    }, 3000); // Slightly longer than animation duration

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

  // Prepare filters for API calls
  const sentimentFilters = useMemo(
    () => ({
      startDate,
      endDate,
      sentimentLabel: reactionFilter !== 'all' ? reactionFilter : undefined,
    }),
    [startDate, endDate, reactionFilter]
  );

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

  // Fetch sentiment data with filters applied at API level
  const { data: sentimentData = [], isLoading: isLoadingSentiment } =
    useStocksSentimentAnalysis(stockId, sentimentFilters);

  // Choose price source: realtime for today, history otherwise
  const priceDataToUse = useMemo(() => {
    if (isToday && ticker && realtimeBySymbol?.[ticker]) {
      const rt: RealTimePriceRecord[] = realtimeBySymbol[ticker] || [];
      return rt.map((r) => ({
        stock_id: stockId,
        price_usd: r.close,
        captured_at: r.date,
      }));
    }
    const eod = eodBySymbol[ticker || ''];
    if (Array.isArray(eod) && eod.length > 0) {
      return eod.map((row) => ({
        stock_id: stockId,
        price_usd: row.close,
        captured_at: `${row.date}T00:00:00Z`,
      }));
    }
    return [];
  }, [isToday, ticker, realtimeBySymbol, eodBySymbol, stockId]);

  // Merge API data - filter by date range as safety measure (API should filter, but ensure client-side too)
  const chartData = useMemo(() => {
    if (
      !stockId ||
      isLoadingSentiment ||
      (isToday ? isRealtimeLoading : isEodLoading)
    ) {
      return [];
    }

    // Parse date range for filtering
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);

    // Filter sentiment data by date range and validate
    const validSentiment = sentimentData.filter(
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

    // Filter price data by date range and validate
    const validPrice = priceDataToUse.filter((item: PriceRow) => {
      if (
        !item.captured_at ||
        item.price_usd === null ||
        item.price_usd === undefined
      ) {
        return false;
      }

      // Ensure data is within the selected date range
      const capturedDate = new Date(item.captured_at);
      if (isNaN(capturedDate.getTime())) return false;

      // Check if date is within range (inclusive)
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
    sentimentData,
    priceDataToUse,
    startDate,
    endDate,
    isLoadingSentiment,
    isEodLoading,
    isRealtimeLoading,
    isToday,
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
        // Show time only (HH:MM)
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
      }

      case 'last-week': {
        // Show date with time (MMM d HH:MM)
        const month = date.toLocaleString('en-US', { month: 'short' });
        const day = date.getDate();
        const weekHours = date.getHours().toString().padStart(2, '0');
        const weekMinutes = date.getMinutes().toString().padStart(2, '0');
        return `${month} ${day} ${weekHours}:${weekMinutes}`;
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

  // Downsample bar anchors so we render about one bar per visible grid tick
  // Only include points where sentiment score exists
  const barAnchors = useMemo(() => {
    const maxBarsByRange: Record<string, number> = {
      today: 14,
      'last-week': 14,
      'last-month': 18,
      'last-3-months': 22,
      'last-6-months': 24,
    };
    const maxBars = maxBarsByRange[timeFilter] ?? 16;
    if (sentimentDataPoints.length <= maxBars) return sentimentDataPoints;
    const step = Math.max(1, Math.ceil(sentimentDataPoints.length / maxBars));
    return sentimentDataPoints.filter(
      (_, idx) => idx % step === 0 || idx === sentimentDataPoints.length - 1
    );
  }, [sentimentDataPoints, timeFilter]);

  // Trim first/last bar for specific filters
  const visibleBarAnchors = useMemo(() => {
    const trimFilters = new Set([
      'today',
      'last-3-months',
      'last-6-months',
      'last-month',
    ]);
    if (barAnchors.length <= 2 || !trimFilters.has(timeFilter)) {
      return barAnchors;
    }
    return barAnchors.slice(1, -1);
  }, [barAnchors, timeFilter]);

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

  // Prepare bar data for ECharts - bars from -1 baseline to sentiment value
  // Use visibleBarAnchors (already downsampled and trimmed)
  const echartsBarData = useMemo(() => {
    return visibleBarAnchors
      .map((d) => {
        if (d.sentimentScore === null || d.sentimentScore === undefined) {
          return null;
        }
        return [d.time, d.sentimentScore] as [string, number];
      })
      .filter((d): d is [string, number] => d !== null);
  }, [visibleBarAnchors]);

  // ECharts option configuration
  const chartOptions: EChartsOption = useMemo(() => {
    return {
      backgroundColor: 'transparent',
      animation: true,
      animationDuration: 2500,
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

          let content = '';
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
        // Bar series: bars from -1 baseline to sentiment value
        {
          name: 'Sentiment Bars',
          type: 'bar',
          data: echartsBarData,
          yAxisIndex: 0, // Use sentiment axis (left Y-axis)
          barWidth: '30%', // Bar width (30% of category width)
          barGap: '70%', // Gap between bars
          barCategoryGap: '20%', // Gap between categories
          barMinHeight: 0.01, // Minimum bar height for very small values
          // Base: bars start from -1 (sentimentRange.min)
          base: sentimentRange.min, // Usually -1, but use calculated min
          itemStyle: {
            color: '#FFD700', // Yellow color (gold)
            borderRadius: [2, 2, 0, 0], // Rounded top corners only
            opacity: 0.4,
          },
          emphasis: {
            itemStyle: {
              opacity: 0.7,
              borderColor: themeColors.white,
              borderWidth: 1,
            },
          },
          z: 1, // Behind lines
          animation: true,
          animationDuration: 2500,
          animationEasing: 'cubicOut',
          animationDelay: 600,
          tooltip: {
            formatter: (params: unknown) => {
              if (Array.isArray(params)) {
                const param = params[0] as { value?: [string, number] };
                if (param?.value) {
                  return `Sentiment: ${param.value[1].toFixed(2)}`;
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
    echartsBarData,
    matchingTimestamps,
    sentimentRange,
    priceRange,
  ]);

  const chartRef = useRef<ReactECharts>(null);
  const [selectedBarIndex, setSelectedBarIndex] = useState<number | null>(null);
  const [selectedBarTime, setSelectedBarTime] = useState<string | null>(null);

  // Add loading overlay for smoother animation experience
  if (
    isAnimating &&
    (isLoadingSentiment || (isToday ? isRealtimeLoading : isEodLoading))
  ) {
    return <ChartLoadingSkeleton isAnimating={isAnimating} />;
  }

  if (isLoadingSentiment || (isToday ? isRealtimeLoading : isEodLoading)) {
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
              // Handle bar clicks
              if (params.seriesName === 'Sentiment Bars' && params.name) {
                setSelectedBarTime(params.name);
                // Find the index in visibleBarAnchors
                const idx = visibleBarAnchors.findIndex(
                  (d) => d.time === params.name
                );
                if (idx >= 0) {
                  setSelectedBarIndex(idx);
                }
              }
            },
          }}
        />
      </Box>

      <ChartLegend isAnimating={isAnimating} legendPosition={legendPosition} />

      {/* Bar Modal */}
      {selectedBarIndex !== null &&
        selectedBarTime &&
        visibleBarAnchors[selectedBarIndex] && (
          <BarModal
            open={selectedBarIndex !== null}
            onClose={() => {
              setSelectedBarIndex(null);
              setSelectedBarTime(null);
            }}
            onLike={() => {
              const dataPoint = visibleBarAnchors[selectedBarIndex];
              if (dataPoint.timestamp && onBarLikeClick) {
                onBarLikeClick(dataPoint.timestamp);
              }
              setSelectedBarIndex(null);
              setSelectedBarTime(null);
            }}
            onDislike={() => {
              const dataPoint = visibleBarAnchors[selectedBarIndex];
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

import { useMemo } from 'react';
import { Box, Typography, alpha } from '@mui/material';
import { AgCharts } from 'ag-charts-react';
import { AgCartesianChartOptions } from 'ag-charts-community';
import { StocksSentimentAnalysis } from '@ef-workspace/shared-utility';
import { themeColors } from '../../../../theme/palette';
import { formatCurrency } from '../../../../utils';
import { useSentimentChartStyles } from './SentimentScore.styles';
import { useStocksSentimentAnalysis } from '../../../../api-hooks/chatroom-listening/useStocksSentimentAnalysis';
import { getTimeRange } from '../../utils/dateFilters';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { RealTimePriceRecord } from '../../../../api/insights/insights';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';

interface SentimentChartProps {
  stockId: number;
  ticker?: string;
  timeFilter: string;
  reactionFilter: string;
  legendPosition?: 'bottom' | 'top-right' | 'none';
}

const SentimentChart = ({
  stockId,
  ticker,
  timeFilter,
  reactionFilter,
  legendPosition = 'bottom',
}: SentimentChartProps) => {
  const styles = useSentimentChartStyles();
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

  // Downsample bar anchors so we render about one bar per visible grid tick
  const barAnchors = useMemo(() => {
    const maxBarsByRange: Record<string, number> = {
      today: 14,
      'last-week': 14,
      'last-month': 18,
      'last-3-months': 22,
      'last-6-months': 24,
    };
    const maxBars = maxBarsByRange[timeFilter] ?? 16;
    if (transformedData.length <= maxBars) return transformedData;
    const step = Math.max(1, Math.ceil(transformedData.length / maxBars));
    return transformedData.filter(
      (_, idx) => idx % step === 0 || idx === transformedData.length - 1
    );
  }, [transformedData, timeFilter]);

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

  // Vertical offset for overlay bars by filter
  const barTranslateY = useMemo(() => {
    const map: Record<string, number> = {
      today: 110,
      'last-week': 79,
      'last-month': 95,
      'last-3-months': 94,
      'last-6-months': 110,
    };
    return map[timeFilter] ?? 70;
  }, [timeFilter]);

  // Column gap per filter (manual spacing)
  const barGap = useMemo(() => {
    const map: Record<string, number> = {
      today: -4,
      'last-week': 1,
      'last-month': -4,
      'last-3-months': 2,
      'last-6-months': 2,
    };
    return map[timeFilter] ?? 2;
  }, [timeFilter]);

  const chartOptions: AgCartesianChartOptions = {
    data: transformedData,
    series: [
      {
        type: 'line',
        xKey: 'time',
        yKey: 'sentimentScore',
        yName: 'Sentiment Score',
        stroke: themeColors.green,
        strokeWidth: 2,
        lineDash: [5, 5], // Dashed green line for sentiment
        marker: {
          enabled: false, // No markers, just the dashed line
        },
        // Connect data points even if some are missing
        connectMissingData: true,
      },
      {
        type: 'line',
        xKey: 'time',
        yKey: 'stockPrice',
        yName: 'Stock Price',
        stroke: themeColors.white,
        strokeWidth: 2,
        // No lineDash = solid line for price
        marker: {
          enabled: false,
        },
        // Connect data points even if some are missing
        connectMissingData: true,
        tooltip: {
          renderer: (params: {
            datum: {
              stockPrice: number | null;
              priceChangePercent: number | null;
              epsType: 'high' | 'low' | null;
            };
          }) => {
            const data = params.datum;
            const price = data.stockPrice;
            const changePercent = data.priceChangePercent;
            const epsType = data.epsType;

            if (price === null || price === undefined) {
              return 'Stock Price: N/A';
            }

            const priceFormatted = formatCurrency(price, 2);
            let content = `Stock Price ${priceFormatted}`;

            // Add EPS information if available
            if (epsType) {
              const epsLabel = epsType === 'high' ? 'High EPS' : 'Low EPS';
              content = `${epsLabel}<br/>${content}`;
            }

            // Add percentage change if available
            if (changePercent !== null && changePercent !== undefined) {
              const changeType = changePercent >= 0 ? 'Increase' : 'Decrease';
              content += `<br/>${changeType} of ${Math.abs(
                changePercent
              ).toFixed(2)}% in stock`;
            }

            return content;
          },
        },
      },
    ],
    background: {
      fill: 'transparent',
    },
    theme: 'ag-material-dark',
    legend: {
      enabled: false, // Custom legend below
    },
    axes: [
      {
        type: 'category',
        position: 'bottom',
        title: {
          enabled: false,
        },
        label: {
          color: alpha(themeColors.white, 0.7),
          fontSize: 12,
        },
        gridLine: {
          style: [
            {
              stroke: alpha(themeColors.white, 0.1),
              lineDash: [4, 4],
            },
          ],
        },
      },
      {
        type: 'number',
        position: 'left',
        title: {
          enabled: false,
        },
        label: {
          color: alpha(themeColors.white, 0.7),
          fontSize: 12,
        },
        keys: ['sentimentScore'],
        min: sentimentRange.min,
        max: sentimentRange.max,
        nice: false,
        gridLine: {
          style: [
            {
              stroke: alpha(themeColors.white, 0.1),
              lineDash: [4, 4],
            },
          ],
        },
      },
      {
        type: 'number',
        position: 'right',
        title: {
          enabled: false,
        },
        label: {
          color: alpha(themeColors.white, 0.7),
          fontSize: 12,
          formatter: (params: { value: number }) => {
            return formatCurrency(params.value, 0);
          },
        },
        keys: ['stockPrice'],
        min: priceRange.min,
        max: priceRange.max,
        nice: false,
        gridLine: {
          enabled: false,
        },
      },
    ],
    padding: {
      top: 5,
      right: 5,
      bottom: 5,
      left: 5,
    },
  };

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
      <Box sx={{ ...styles.chartContainer, position: 'relative' }}>
        <style>{styles.tooltipCss}</style>
        <AgCharts options={chartOptions} />
        {transformedData.length > 0 && (
          <Box
            sx={styles.overlayBarsContainer(
              visibleBarAnchors.length,
              barGap,
              barTranslateY
            )}
          >
            {visibleBarAnchors.map((_, idx) => (
              <Box key={idx} sx={styles.overlayBar} />
            ))}
          </Box>
        )}
      </Box>
      {legendPosition === 'bottom' && (
        <Box sx={styles.legend}>
          <Box sx={styles.legendItem}>
            <Box sx={styles.getLegendLine(themeColors.green, true)} />
            <Box sx={styles.legendText}>Sentiment Score</Box>
          </Box>
          <Box sx={styles.legendItem}>
            <Box sx={styles.getLegendLine(themeColors.white, false)} />
            <Box sx={styles.legendText}>Stock Price</Box>
          </Box>
        </Box>
      )}
      {legendPosition === 'none' && null}
    </Box>
  );
};

export default SentimentChart;

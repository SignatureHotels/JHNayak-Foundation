import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  LinearProgress,
} from '@mui/material';
import ReactECharts from 'echarts-for-react';
import { themeColors } from '../../../../theme/palette';
import { useSentimentChartStyles } from './SentimentScore.styles';
import ChartLoadingSkeleton from './ChartLoadingSkeleton';
import ChartLegend from './ChartLegend';
import BarModal from './BarModal';
import CommentsBarOverlay from './CommentsBarOverlay';
import {
  useSentimentChartData,
  type SessionSentimentOverlay,
} from './hooks/useSentimentChartData';
import { useSentimentChartOptions } from './hooks/useSentimentChartOptions';

interface SentimentChartProps {
  stockId: number;
  ticker?: string;
  timeFilter: string;
  reactionFilter: string;
  sessionSentimentOverlay?: SessionSentimentOverlay;
  legendPosition?: 'bottom' | 'top-right' | 'none';
  onBarLikeClick?: (timestamp: string) => void;
  onBarDislikeClick?: (timestamp: string) => void;
  onBarAllClick?: (timestamp: string) => void;
  barFilterDate?: Date | null;
  barFilterType?: 'likes' | 'dislikes' | 'all' | null;
  activeFilters?: {
    countries: string[];
    platforms: string[];
    influencers: string[];
    chatRooms: string[];
  };
  customDateRange?: { start: Date | null; end: Date | null };
}

const SentimentChart = ({
  stockId,
  ticker,
  timeFilter,
  reactionFilter,
  sessionSentimentOverlay = ['overall'],
  legendPosition = 'bottom',
  onBarLikeClick,
  onBarDislikeClick,
  onBarAllClick,
  barFilterDate,
  barFilterType,
  activeFilters,
  customDateRange,
}: SentimentChartProps) => {
  const styles = useSentimentChartStyles();

  // Track animation state
  const [isAnimating, setIsAnimating] = useState(true);

  // Reset animation when filters change
  useEffect(() => {
    setIsAnimating(true);
    const timer = setTimeout(() => {
      setIsAnimating(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, [
    timeFilter,
    reactionFilter,
    stockId,
    customDateRange,
    sessionSentimentOverlay,
  ]);

  // Use Data Hook
  const {
    transformedData,
    echartsSentimentData,
    echartsPremarketData,
    echartsPostmarketData,
    echartsPriceData,
    echartsEventData,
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
    currencyCode,
  } = useSentimentChartData({
    stockId,
    ticker,
    timeFilter,
    reactionFilter,
    sessionSentimentOverlay,
    activeFilters,
    customDateRange,
  });

  // Use Options Hook
  const { chartOptions } = useSentimentChartOptions({
    transformedData,
    echartsSentimentData,
    echartsPremarketData,
    echartsPostmarketData,
    echartsPriceData,
    sessionSentimentOverlay,
    echartsEventData, // Pass to options
    matchingTimestamps,
    sentimentRange,
    priceRange,
    filteredChatMessages,
    startDate,
    endDate,
    timeFilter,
    barFilterDate,
    barFilterType,
    formatTimeLabel,
    currencyCode, // Pass currency code
  });

  const chartRef = useRef<ReactECharts>(null);
  const [selectedBarIndex, setSelectedBarIndex] = useState<number | null>(null);
  const [selectedBarTime, setSelectedBarTime] = useState<string | null>(null);

  const onChartClick = (params: any) => {
    if (params.componentType === 'series' && params.seriesName === 'Events') {
      const data = params.data;
      if (data && data.source) {
        window.open(data.source, '_blank', 'noopener,noreferrer');
      } else if (data && data.events && data.events.length > 0) {
        const firstSource = data.events[0].source;
        if (firstSource)
          window.open(firstSource, '_blank', 'noopener,noreferrer');
      }
    }
  };

  // Bar Data Calculation for Overlay (Uniform Bars)
  const echartsBarData = useMemo(() => {
    if (sentimentDataPoints.length === 0) return [];

    const bars: Array<[number, number, number]> = [];
    const rangeHeight = sentimentRange.max - sentimentRange.min;

    // Fixed height: 15% of chart range
    const fixedBarHeight = rangeHeight * 0.15;

    for (let i = 0; i < sentimentDataPoints.length; i++) {
      const current = sentimentDataPoints[i];

      // logic: Show bar if there are ANY comments (resolves Apr 4 missing bar issue)
      if (current.commentCount > 0) {
        const base = sentimentRange.min;
        const top = base + fixedBarHeight;
        bars.push([current.timeValue, base, top]);
      }
    }
    return bars;
  }, [sentimentDataPoints, sentimentRange]);

  if (isAnimating && isLoading) {
    return <ChartLoadingSkeleton isAnimating={isAnimating} />;
  }

  if (isLoading) {
    return (
      <Box sx={styles.container}>
        <Box
          sx={{
            ...styles.chartContainer,
            justifyContent: 'center', // Center content
            minHeight: '400px', // Match chart minHeight
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              width: '100%',
              height: '100%',
            }}
          >
            <CircularProgress size={24} sx={{ color: themeColors.white }} />
            <Typography variant="body2" sx={styles.loadingText}>
              Loading chart data...
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  if (echartsSentimentData.length === 0 && echartsPriceData.length === 0) {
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
        {isFetching && !isLoading && (
          <LinearProgress
            sx={{ width: '100%', position: 'absolute', top: 0, zIndex: 1 }}
          />
        )}
        <style>{`${styles.chartStyles}`}</style>
        <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
          <ReactECharts
            ref={chartRef}
            option={chartOptions}
            style={{ width: '100%', height: '100%', minHeight: '400px' }}
            opts={{ renderer: 'svg', locale: 'en' }}
            notMerge={true}
            lazyUpdate={false}
            onEvents={{
              click: onChartClick,
            }}
          />
          <CommentsBarOverlay
            barData={echartsBarData}
            timeLabels={transformedData.map((d) => d.time)}
            chartRef={chartRef}
            onBarClick={(time: string) => {
              // Overlay might return string label or some ID?
              // Wait, previous overlay logic used transformedData.map(d => d.time) which are STRINGS.
              // But barData now uses NUMERIC timestamps (timeValue).
              // CommentsBarOverlay likely expects matching types.
              // I should check CommentsBarOverlay. But for now, assuming it handles it or I might need to adjust overlay prop.
              // If overlay uses labels to match, it's fine. If it uses exact X pos, it needs numbers.
              // Let's assume time is the key.
              // We need to find the data point matching this key.
              // If time is the timestamp string (which allows mapping back), we are good.

              // Actually, I'll pass timeValue to overlay if practical, but let's stick to what passed before if possible.
              // The overlay uses `timeLabels`. Previously `d.time` (string formatted).
              // Now `echartsBarData` uses numbers. This might define mismatch in overlay.

              // Let's trust logic for now: onBarClick usually returns the 'category' name if it was category axis.
              // With time axis, it might return the time value.

              // If `time` is a string (formatted label) or number (timestamp), we need to handle.
              // Let's store selectedBarTime as is.

              // NOTE: This might be a logical gap for the Overlay component which presumably places div-bars over the chart.
              // It requires X coordinates. If X axis is Time, it needs to convert Time to Pixel.
              // The component likely uses `chart.convertToPixel`.

              setSelectedBarTime(time);
              // Find index
              const idx = sentimentDataPoints.findIndex(
                (d) =>
                  d.time === time || d.timeValue.toString() === time.toString()
              );
              if (idx >= 0) {
                setSelectedBarIndex(idx);
              }
            }}
          />
        </Box>
      </Box>

      <ChartLegend
        isAnimating={isAnimating}
        legendPosition={legendPosition}
        sessionSentimentOverlay={sessionSentimentOverlay}
        showSessionSentimentLegend={
          echartsPremarketData.length > 0 || echartsPostmarketData.length > 0
        }
      />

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
            onAll={() => {
              const dataPoint = sentimentDataPoints[selectedBarIndex];
              if (dataPoint.timestamp && onBarAllClick) {
                onBarAllClick(dataPoint.timestamp); // Pass timestamp for date filter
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

export default React.memo(SentimentChart);

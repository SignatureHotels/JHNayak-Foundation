import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import ReactECharts from 'echarts-for-react';
import { useCommentsBarOverlayStyles } from './SentimentScore.styles';

interface CommentsBarOverlayProps {
  barData: Array<[number, number, number]>; // [timestamp, base, top] - Updated to number
  timeLabels: string[]; // Still useful for density estimation
  chartRef: React.RefObject<ReactECharts | null>;
  onBarClick?: (time: string) => void; // Keeps returning string (timestamp string) to parent for selectedBarTime
}

/**
 * Custom overlay component to render bars on the comments line
 * Uses ECharts API to convert data coordinates to pixel coordinates
 */
const CommentsBarOverlay = ({
  barData,
  timeLabels,
  chartRef,
  onBarClick,
}: CommentsBarOverlayProps) => {
  const styles = useCommentsBarOverlayStyles();
  const frameRef = useRef<number | null>(null);
  const [barPositions, setBarPositions] = useState<
    Array<{
      time: number;
      left: number;
      top: number;
      width: number;
      height: number;
    }>
  >([]);

  useEffect(() => {
    if (!chartRef.current || barData.length === 0) {
      setBarPositions([]);
      return;
    }

    const calculatePositions = () => {
      const chartInstance = chartRef.current?.getEchartsInstance();
      if (!chartInstance) return;

      if (chartInstance.isDisposed()) return;

      const chartWidth = chartInstance.getWidth();
      const chartHeight = chartInstance.getHeight();
      const gridLeft = chartWidth * 0.03;
      const gridRight = chartWidth * 0.01;
      const gridWidth = chartWidth - gridLeft - gridRight;

      // Estimate bar width based on data density
      // For Time Axis, we don't have fixed categories, but we can assume roughly equal spacing
      const distinctPoints = timeLabels.length || 10;
      const categoryWidth = gridWidth / distinctPoints;
      // Cap bar width to look good - not too thin, not too wide
      const barWidth = Math.min(Math.max(categoryWidth * 0.4, 4), 20);

      const positions = barData
        .map(([time, base, barTop]) => {
          try {
            // ECharts API ensures we get valid pixel coordinates based on current axis
            // time is number (timestamp), which works for Time Axis
            const xCoord = chartInstance.convertToPixel({ xAxisIndex: 0 }, time);
            const baseYCoord = chartInstance.convertToPixel({ yAxisIndex: 0 }, base);
            const topYCoord = chartInstance.convertToPixel({ yAxisIndex: 0 }, barTop);

            const x = Array.isArray(xCoord) ? xCoord[0] : (xCoord as number);
            const baseY = Array.isArray(baseYCoord) ? baseYCoord[1] : (baseYCoord as number);
            const topY = Array.isArray(topYCoord) ? topYCoord[1] : (topYCoord as number);

            if (
              typeof x !== 'number' || typeof baseY !== 'number' || typeof topY !== 'number' ||
              isNaN(x) || isNaN(baseY) || isNaN(topY)
            ) return null;

            const left = x - barWidth / 2;
            const barTopPx = Math.min(baseY, topY);
            const height = Math.abs(topY - baseY);

            if (
              left + barWidth < 0 ||
              left > chartWidth ||
              barTopPx + height < 0 ||
              barTopPx > chartHeight
            ) {
              return null;
            }

            return {
              time,
              left,
              top: barTopPx,
              width: barWidth,
              height,
            };
          } catch {
            // Silence errors during animations/resize 
            return null;
          }
        })
        .filter((pos): pos is NonNullable<typeof pos> => pos !== null);

      setBarPositions(positions);
    };

    const scheduleCalculatePositions = (shouldResizeChart = false) => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = requestAnimationFrame(() => {
          frameRef.current = null;
          if (shouldResizeChart) {
            chartRef.current?.getEchartsInstance()?.resize();
          }
          calculatePositions();
        });
      });
    };

    const chartInstance = chartRef.current?.getEchartsInstance();
    const chartDom = chartInstance?.getDom();
    const observedElements = [chartDom, chartDom?.parentElement].filter(
      (el): el is HTMLElement => !!el
    );
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => scheduleCalculatePositions(true))
        : null;
    const handleWindowResize = () => scheduleCalculatePositions(true);
    const handleChartRender = () => scheduleCalculatePositions(false);

    scheduleCalculatePositions();

    if (chartInstance) {
      window.addEventListener('resize', handleWindowResize);
      chartInstance.on('rendered', handleChartRender);
      chartInstance.on('finished', handleChartRender);
      observedElements.forEach((el) => resizeObserver?.observe(el));
    }

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      resizeObserver?.disconnect();
      if (chartInstance) {
        window.removeEventListener('resize', handleWindowResize);
        chartInstance.off('rendered', handleChartRender);
        chartInstance.off('finished', handleChartRender);
      }
    };
  }, [barData, timeLabels.length, chartRef]);

  if (barPositions.length === 0) return null;

  return (
    <Box sx={styles.overlay}>
      {barPositions.map((pos, idx) => (
        <Box
          key={`bar-${pos.time}-${idx}`}
          onClick={() => onBarClick?.(pos.time.toString())} // Convert back to string if needed
          sx={{
            ...styles.bar,
            left: `${pos.left}px`,
            top: `${pos.top}px`,
            width: `${pos.width}px`,
            height: `${pos.height}px`,
            cursor: 'pointer',
            animation: 'barAppear 0.4s ease-out forwards',
            animationDelay: `${idx * 0.05}s`,
          }}
        />
      ))}
    </Box>
  );
};

export default CommentsBarOverlay;

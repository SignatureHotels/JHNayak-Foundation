import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import ReactECharts from 'echarts-for-react';
import { useCommentsBarOverlayStyles } from './SentimentScore.styles';

interface CommentsBarOverlayProps {
  barData: Array<[string, number, number]>; // [time, base, top]
  timeLabels: string[];
  chartRef: React.RefObject<ReactECharts | null>;
  onBarClick?: (time: string) => void;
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
  const [barPositions, setBarPositions] = useState<
    Array<{
      time: string;
      left: number;
      top: number;
      width: number;
      height: number;
    }>
  >([]);

  useEffect(() => {
    if (!chartRef.current || barData.length === 0 || timeLabels.length === 0) {
      setBarPositions([]);
      return;
    }

    const calculatePositions = () => {
      const chartInstance = chartRef.current?.getEchartsInstance();
      if (!chartInstance) return;

      // Check if chart is disposed
      if (chartInstance.isDisposed()) return;

      // Get chart dimensions
      const chartWidth = chartInstance.getWidth();
      const gridLeft = chartWidth * 0.03;
      const gridRight = chartWidth * 0.01;
      const gridWidth = chartWidth - gridLeft - gridRight;

      // Calculate bar width (30% of category width)
      const categoryWidth = gridWidth / timeLabels.length;
      const barWidth = categoryWidth * 0.3;

      const positions = barData
        .map(([time, base, top]) => {
          const timeIndex = timeLabels.findIndex((t) => t === time);
          if (timeIndex === -1) return null;

          try {
            // ECharts API ensures we get valid pixel coordinates based on current axis
            const xCoord = chartInstance.convertToPixel({ xAxisIndex: 0 }, time);
            const baseYCoord = chartInstance.convertToPixel({ yAxisIndex: 0 }, base);
            const topYCoord = chartInstance.convertToPixel({ yAxisIndex: 0 }, top);

            const x = Array.isArray(xCoord) ? xCoord[0] : (xCoord as number);
            const baseY = Array.isArray(baseYCoord) ? baseYCoord[1] : (baseYCoord as number);
            const topY = Array.isArray(topYCoord) ? topYCoord[1] : (topYCoord as number);

            if (
              typeof x !== 'number' || typeof baseY !== 'number' || typeof topY !== 'number' ||
              isNaN(x) || isNaN(baseY) || isNaN(topY)
            ) return null;

            return {
              time,
              left: x - barWidth / 2,
              top: Math.min(baseY, topY),
              width: barWidth,
              height: Math.abs(topY - baseY),
            };
          } catch (e) {
            console.warn('Error calculating bar position:', e);
            return null;
          }
        })
        .filter((pos): pos is NonNullable<typeof pos> => pos !== null);

      setBarPositions(positions);
    };

    // Delay calculation slightly to allow ECharts to finish layout update from prop changes
    // Using requestAnimationFrame twice helps ensure we are in a valid paint frame after updates
    const timer = requestAnimationFrame(() => {
      requestAnimationFrame(calculatePositions);
    });

    const handleResize = () => {
      requestAnimationFrame(calculatePositions);
    };

    const chartInstance = chartRef.current?.getEchartsInstance();
    if (chartInstance) {
      window.addEventListener('resize', handleResize);
      chartInstance.on('resize', handleResize);
      chartInstance.on('finished', handleResize); // Listen for render finish
    }

    return () => {
      cancelAnimationFrame(timer);
      if (chartInstance) {
        window.removeEventListener('resize', handleResize);
        chartInstance.off('resize', handleResize);
        chartInstance.off('finished', handleResize);
      }
    };
  }, [barData, timeLabels, chartRef]);

  if (barPositions.length === 0) return null;

  return (
    <Box sx={styles.overlay}>
      {barPositions.map((pos, idx) => (
        <Box
          key={`bar-${pos.time}-${idx}`}
          onClick={() => onBarClick?.(pos.time)}
          sx={{
            ...styles.bar,
            left: `${pos.left}px`,
            top: `${pos.top}px`,
            width: `${pos.width}px`,
            height: `${pos.height}px`,
            cursor: 'pointer',
            animation: 'barAppear 0.4s ease-out forwards',
            animationDelay: `${idx * 0.05}s`, // Stagger effect
          }}
        />
      ))}
    </Box>
  );
};

export default CommentsBarOverlay;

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

    const chartInstance = chartRef.current?.getEchartsInstance();
    if (!chartInstance) {
      setBarPositions([]);
      return;
    }

    // Get chart dimensions
    const chartWidth = chartInstance.getWidth();

    // Calculate grid dimensions (matching ECharts grid config)
    const gridLeft = chartWidth * 0.03; // 3% left padding
    const gridRight = chartWidth * 0.01; // 1% right padding

    const gridWidth = chartWidth - gridLeft - gridRight;

    // Calculate bar width (30% of category width)
    const categoryWidth = gridWidth / timeLabels.length;
    const barWidth = categoryWidth * 0.3;

    // Convert data coordinates to pixel positions using ECharts API
    const positions = barData
      .map(([time, base, top]) => {
        // Find time index
        const timeIndex = timeLabels.findIndex((t) => t === time);
        if (timeIndex === -1) return null;

        try {
          // Use ECharts convertToPixel API for accurate positioning
          // For category axis, convertToPixel returns [x, y] where x is the pixel position
          const xCoord = chartInstance.convertToPixel({ xAxisIndex: 0 }, time);
          const x = Array.isArray(xCoord) ? xCoord[0] : (xCoord as number);
          if (typeof x !== 'number' || isNaN(x)) return null;

          // For value axis, convertToPixel returns [x, y] where y is the pixel position
          // Use sentiment score axis (yAxisIndex: 0) for baseline positioning
          const baseYCoord = chartInstance.convertToPixel(
            { yAxisIndex: 0 },
            base
          );
          const topYCoord = chartInstance.convertToPixel(
            { yAxisIndex: 0 },
            top
          );

          // Extract Y coordinate from the result
          const baseY = Array.isArray(baseYCoord)
            ? baseYCoord[1]
            : (baseYCoord as number);
          const topY = Array.isArray(topYCoord)
            ? topYCoord[1]
            : (topYCoord as number);

          if (
            typeof baseY !== 'number' ||
            typeof topY !== 'number' ||
            isNaN(baseY) ||
            isNaN(topY)
          )
            return null;

          const barHeight = Math.abs(topY - baseY);

          return {
            time,
            left: x - barWidth / 2,
            top: Math.min(baseY, topY),
            width: barWidth,
            height: barHeight,
          };
        } catch {
          // Fallback to manual calculation if API fails
          // This fallback won't work properly without sentiment range, so return null
          return null;
        }
      })
      .filter((pos): pos is NonNullable<typeof pos> => pos !== null);

    setBarPositions(positions);

    // Update positions on resize
    const handleResize = () => {
      const instance = chartRef.current?.getEchartsInstance();
      if (instance) {
        const w = instance.getWidth();
        // Recalculate positions
        const gridL = w * 0.03;
        const gridR = w * 0.01;
        const gridW = w - gridL - gridR;
        const catWidth = gridW / timeLabels.length;
        const bWidth = catWidth * 0.3;

        const newPositions = barData
          .map(([time, base, top]) => {
            const idx = timeLabels.findIndex((t) => t === time);
            if (idx === -1) return null;

            try {
              // Use ECharts convertToPixel API
              const xCoord = instance.convertToPixel({ xAxisIndex: 0 }, time);
              const baseYCoord = instance.convertToPixel(
                { yAxisIndex: 0 },
                base
              );
              const topYCoord = instance.convertToPixel({ yAxisIndex: 0 }, top);

              const x = Array.isArray(xCoord) ? xCoord[0] : (xCoord as number);
              const baseY = Array.isArray(baseYCoord)
                ? baseYCoord[1]
                : (baseYCoord as number);
              const topY = Array.isArray(topYCoord)
                ? topYCoord[1]
                : (topYCoord as number);

              if (
                typeof x === 'number' &&
                typeof baseY === 'number' &&
                typeof topY === 'number' &&
                !isNaN(x) &&
                !isNaN(baseY) &&
                !isNaN(topY)
              ) {
                return {
                  time,
                  left: x - bWidth / 2,
                  top: Math.min(baseY, topY),
                  width: bWidth,
                  height: Math.abs(topY - baseY),
                };
              }
            } catch {
              // Fallback - return null if API fails
              return null;
            }
            return null;
          })
          .filter((p): p is NonNullable<typeof p> => p !== null);
        setBarPositions(newPositions);
      }
    };

    // Listen for chart resize
    window.addEventListener('resize', handleResize);
    chartInstance.on('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chartInstance.off('resize', handleResize);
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
          }}
        />
      ))}
    </Box>
  );
};

export default CommentsBarOverlay;

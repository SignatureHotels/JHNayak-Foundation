import { Box, alpha } from '@mui/material';
import { COMPONENT_COLORS, CHART_CONFIG } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { formatNumber } from '../../../../utils';

export interface ChartDataPoint {
  label: string;
  eps: number;
  revenue: number;
}

interface LineChartProps {
  data: ChartDataPoint[];
  showEstimates?: boolean;
}

const useLineChartStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.flexRowGap(0),
      justifyContent: 'center',
    },
    chartContainer: {
      width: '368px',
      height: '240px',
      ...commonStyles.padding(2),
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.borderRadius(1.25),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
  };
};

const LineChart = ({ data, showEstimates = false }: LineChartProps) => {
  const styles = useLineChartStyles();

  // Calculate chart dimensions and scales
  const chartHeight = CHART_CONFIG.LINE_CHART.HEIGHT;
  const chartWidth = CHART_CONFIG.LINE_CHART.WIDTH;
  const padding = CHART_CONFIG.LINE_CHART.PADDING;
  const chartAreaWidth = chartWidth - padding * 2;
  const chartAreaHeight = chartHeight - padding * 2;

  // Find min and max values for scaling
  const allValues = data.flatMap((d) => [d.eps, d.revenue]);
  const minValue = Math.max(0, Math.min(...allValues) * 0.9);
  const maxValue = Math.max(...allValues) * 1.1; // Add 10% padding

  const valueRange = maxValue - minValue;

  // Convert value to Y coordinate
  const valueToY = (value: number) => {
    return (
      chartHeight -
      padding -
      ((value - minValue) / valueRange) * chartAreaHeight
    );
  };

  // Convert index to X coordinate
  const indexToX = (index: number) => {
    return padding + (index / (data.length - 1)) * chartAreaWidth;
  };

  // Generate path for EPS line
  const generateEPSPath = () => {
    const points = data.map((d, i) => {
      const x = indexToX(i);
      const y = valueToY(d.eps);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    });
    return points.join(' ');
  };

  // Generate path for Revenue line
  const generateRevenuePath = () => {
    const points = data.map((d, i) => {
      const x = indexToX(i);
      const y = valueToY(d.revenue);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    });
    return points.join(' ');
  };

  // Generate Y-axis labels (from max to min for proper display)
  const yAxisLabels = [];
  const numLabels = CHART_CONFIG.LINE_CHART.NUM_Y_LABELS;
  for (let i = 0; i <= numLabels; i++) {
    const value = minValue + (valueRange * i) / numLabels;
    yAxisLabels.push(formatNumber(value, 1));
  }

  return (
    <Box sx={styles.container}>
      <Box sx={styles.chartContainer}>
        <svg
          width="100%"
          height={chartHeight}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Y-axis grid lines */}
          {yAxisLabels.map((label, i) => {
            // Reverse the Y position: max value at top (low Y), min value at bottom (high Y)
            const reversedIndex = numLabels - i;
            const y = padding + (chartAreaHeight * reversedIndex) / numLabels;
            return (
              <g key={`grid-${i}`}>
                <line
                  x1={padding}
                  y1={y}
                  x2={chartWidth - padding}
                  y2={y}
                  stroke={CHART_CONFIG.LINE_CHART.GRID_LINE_COLOR}
                  strokeWidth={CHART_CONFIG.LINE_CHART.GRID_LINE_WIDTH}
                />
                <text
                  x={padding - CHART_CONFIG.LINE_CHART.Y_AXIS_OFFSET}
                  y={y + 4}
                  fill={CHART_CONFIG.LINE_CHART.AXIS_LABEL_COLOR}
                  fontSize={CHART_CONFIG.LINE_CHART.AXIS_LABEL_FONT_SIZE}
                  textAnchor="end"
                >
                  ${label}
                </text>
              </g>
            );
          })}

          {/* EPS Line */}
          <path
            d={generateEPSPath()}
            fill="none"
            stroke={COMPONENT_COLORS.CHART_EPS}
            strokeWidth={CHART_CONFIG.LINE_CHART.STROKE_WIDTH}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* EPS Dots */}
          {data.map((d, i) => {
            const x = indexToX(i);
            const y = valueToY(d.eps);
            return (
              <circle
                key={`eps-dot-${i}`}
                cx={x}
                cy={y}
                r={CHART_CONFIG.LINE_CHART.DOT_RADIUS}
                fill={COMPONENT_COLORS.CHART_EPS}
              />
            );
          })}

          {/* Revenue Line */}
          <path
            d={generateRevenuePath()}
            fill="none"
            stroke={COMPONENT_COLORS.CHART_REVENUE}
            strokeWidth={CHART_CONFIG.LINE_CHART.STROKE_WIDTH}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Revenue Dots */}
          {data.map((d, i) => {
            const x = indexToX(i);
            const y = valueToY(d.revenue);
            return (
              <circle
                key={`revenue-dot-${i}`}
                cx={x}
                cy={y}
                r={CHART_CONFIG.LINE_CHART.DOT_RADIUS}
                fill={COMPONENT_COLORS.CHART_REVENUE}
              />
            );
          })}

          {/* X-axis labels */}
          {data.map((d, i) => {
            const x = indexToX(i);
            return (
              <text
                key={`x-label-${i}`}
                x={x}
                y={
                  chartHeight - padding + CHART_CONFIG.LINE_CHART.X_AXIS_OFFSET
                }
                fill={CHART_CONFIG.LINE_CHART.AXIS_LABEL_COLOR}
                fontSize={CHART_CONFIG.LINE_CHART.X_AXIS_LABEL_FONT_SIZE}
                textAnchor="middle"
              >
                {d.label}
              </text>
            );
          })}
        </svg>
      </Box>
    </Box>
  );
};

export default LineChart;

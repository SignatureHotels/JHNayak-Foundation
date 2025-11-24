import { Box, Typography, Button } from '@mui/material';
import LineChart from '../line-chart/LineChart';
import { COMPONENT_COLORS, COMPONENT_LABELS } from '../../utils/constants';
import { useChartSectionStyles } from './CompanyEarnings.styles';

interface ChartSectionProps {
  chartData: Array<{ label: string; eps: number; revenue: number }>;
  showEstimates: boolean;
  onToggleEstimates: () => void;
}

const ChartSection = ({
  chartData,
  showEstimates,
  onToggleEstimates,
}: ChartSectionProps) => {
  const styles = useChartSectionStyles();

  return (
    <Box sx={styles.container}>
      <Box sx={styles.headerContainer}>
        <Box sx={styles.legendContainer}>
          <Box sx={styles.legendItem}>
            <Box sx={styles.getLegendDot(COMPONENT_COLORS.CHART_EPS)} />
            <Typography variant="caption" sx={styles.legendText}>
              {COMPONENT_LABELS.EPS}
            </Typography>
          </Box>
          <Box sx={styles.legendItem}>
            <Box sx={styles.getLegendDot(COMPONENT_COLORS.CHART_REVENUE)} />
            <Typography variant="caption" sx={styles.legendText}>
              {COMPONENT_LABELS.REVENUE}
            </Typography>
          </Box>
        </Box>
        <Button sx={styles.showEstimatesButton} onClick={onToggleEstimates}>
          {COMPONENT_LABELS.SHOW_ESTIMATES}
        </Button>
      </Box>
      <LineChart data={chartData} showEstimates={showEstimates} />
    </Box>
  );
};

export default ChartSection;


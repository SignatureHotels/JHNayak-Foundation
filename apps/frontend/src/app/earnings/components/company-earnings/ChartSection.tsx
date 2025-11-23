import { Box, Typography, Button, useTheme, alpha } from '@mui/material';
import LineChart from '../line-chart/LineChart';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS, COMPONENT_LABELS } from '../../utils/constants';

interface ChartSectionProps {
  chartData: Array<{ label: string; eps: number; revenue: number }>;
  showEstimates: boolean;
  onToggleEstimates: () => void;
}

const useChartSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.mb(1),
    },
    headerContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
    },
    legendContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    legendDot: (backgroundColor: string) => ({
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(backgroundColor),
    }),
    legendText: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
    },
    showEstimatesButton: {
      ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.2)),
      color: themeColors.white,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(0.75),
      textTransform: 'none' as const,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight,
      border: `1px solid ${alpha(themeColors.lightBlue, 0.3)}`,
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.3)),
      },
    },
  };
};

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
            <Box sx={styles.legendDot(COMPONENT_COLORS.CHART_EPS)} />
            <Typography variant="caption" sx={styles.legendText}>
              {COMPONENT_LABELS.EPS}
            </Typography>
          </Box>
          <Box sx={styles.legendItem}>
            <Box sx={styles.legendDot(COMPONENT_COLORS.CHART_REVENUE)} />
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


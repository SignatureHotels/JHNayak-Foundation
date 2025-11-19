import { Box, Typography, Button, useTheme } from '@mui/material';
import LineChart from '../line-chart/LineChart';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { ComponentColors, ComponentLabels } from '../../utils/constants';

interface ChartSectionProps {
  chartData: Array<{ label: string; eps: number; revenue: number }>;
  showEstimates: boolean;
  onToggleEstimates: () => void;
}

const useChartSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    showEstimatesButton: {
      backgroundColor: 'rgba(79, 195, 247, 0.2)',
      color: themeColors.white,
      borderRadius: theme.spacing(0.75),
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(0.75),
      textTransform: 'none' as const,
      fontSize: '12px',
      fontWeight: 500,
      border: `1px solid rgba(79, 195, 247, 0.3)`,
      '&:hover': {
        backgroundColor: 'rgba(79, 195, 247, 0.3)',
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
  const commonStyles = useCommonStyles();
  const theme = useTheme();

  return (
    <Box sx={{ ...commonStyles.flexColumnGap(2), ...commonStyles.mb(1) }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          ...commonStyles.flexAlignCenter,
        }}
      >
        <Box
          sx={{
            ...commonStyles.flexRowGap(2),
            ...commonStyles.flexAlignCenter,
          }}
        >
          <Box
            sx={{
              ...commonStyles.flexRowGap(0.5),
              ...commonStyles.flexAlignCenter,
            }}
          >
            <Box
              sx={{
                width: theme.spacing(1),
                height: theme.spacing(1),
                borderRadius: '50%',
                backgroundColor: ComponentColors.CHART_EPS,
              }}
            />
            <Typography
              variant="caption"
              color="whiteText"
              sx={{
                color: themeColors.white,
                fontSize: '12px',
                fontWeight: 400,
              }}
            >
              {ComponentLabels.EPS}
            </Typography>
          </Box>
          <Box
            sx={{
              ...commonStyles.flexRowGap(0.5),
              ...commonStyles.flexAlignCenter,
            }}
          >
            <Box
              sx={{
                width: theme.spacing(1),
                height: theme.spacing(1),
                borderRadius: '50%',
                backgroundColor: ComponentColors.CHART_REVENUE,
              }}
            />
            <Typography
              variant="caption"
              color="whiteText"
              sx={{
                color: themeColors.white,
                fontSize: '12px',
                fontWeight: 400,
              }}
            >
              {ComponentLabels.REVENUE}
            </Typography>
          </Box>
        </Box>
        <Button sx={styles.showEstimatesButton} onClick={onToggleEstimates}>
          {ComponentLabels.SHOW_ESTIMATES}
        </Button>
      </Box>
      <LineChart data={chartData} showEstimates={showEstimates} />
    </Box>
  );
};

export default ChartSection;


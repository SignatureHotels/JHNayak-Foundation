import { Box, Typography, useTheme, alpha } from '@mui/material';
import { userRevenueMetrics, MetricData } from './data';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';

interface MetricProps {
  label: string;
  value: string;
  change?: string;
}

const useUserRevenueStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(4),
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(0, 2),
    },
    metric: {
      ...commonStyles.flexColumnGap(0.5),
    },
    metricLabel: {
      color: alpha(themeColors.white, 0.6),
      // fontSize, fontWeight, and fontFamily handled by Typography variant="caption"
      lineHeight: 1.2,
    },
    metricValue: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body1"
      lineHeight: 1.2,
    },
    metricChange: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      color: themeColors.green,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="caption"
      lineHeight: 1.2,
    },
    metricRow: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
  };
};

const Metric = ({ label, value, change }: MetricProps) => {
  const styles = useUserRevenueStyles();

  return (
    <Box sx={styles.metric}>
      <Typography variant="caption" sx={styles.metricLabel}>
        {label}
      </Typography>
      <Box sx={styles.metricRow}>
        <Typography variant="body1" sx={styles.metricValue}>
          {value}
        </Typography>
        {change && (
          <Typography variant="caption" sx={styles.metricChange}>
            {change}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

const UserRevenue = () => {
  const styles = useUserRevenueStyles();

  return (
    <Box sx={styles.container}>
      {userRevenueMetrics.map((metric: MetricData) => (
        <Metric
          key={metric.label}
          label={metric.label}
          value={metric.value}
          change={metric.change}
        />
      ))}
    </Box>
  );
};

export default UserRevenue;

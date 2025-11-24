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
      fontSize: theme.typography.caption.fontSize || '12px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      fontFamily: theme.typography.fontFamily,
      lineHeight: 1.2,
    },
    metricValue: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize || '16px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      fontFamily: theme.typography.fontFamily,
      lineHeight: 1.2,
    },
    metricChange: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      color: themeColors.green,
      fontSize: theme.typography.caption.fontSize || '12px',
      fontWeight: theme.typography.button.fontWeight || 500,
      fontFamily: theme.typography.fontFamily,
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
      <Typography sx={styles.metricLabel}>{label}</Typography>
      <Box sx={styles.metricRow}>
        <Typography sx={styles.metricValue}>{value}</Typography>
        {change && <Typography sx={styles.metricChange}>{change}</Typography>}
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

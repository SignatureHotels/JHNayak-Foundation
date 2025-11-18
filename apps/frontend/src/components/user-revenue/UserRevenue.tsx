import { Box, Typography, useTheme } from '@mui/material';
import { userRevenueMetrics, MetricData } from './data';
import { themeColors } from '../../theme/palette';

interface MetricProps {
  label: string;
  value: string;
  change?: string;
}

const useUserRevenueStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(4),
      padding: theme.spacing(0, 2),
    },
    metric: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(0.5),
    },
    metricLabel: {
      color: 'rgba(255, 255, 255, 0.6)',
      fontSize: '12px',
      fontWeight: 400,
      lineHeight: 1.2,
    },
    metricValue: {
      color: themeColors.white,
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.2,
    },
    metricChange: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(0.5),
      color: '#00E5CC',
      fontSize: '12px',
      fontWeight: 500,
      lineHeight: 1.2,
    },
    metricRow: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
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

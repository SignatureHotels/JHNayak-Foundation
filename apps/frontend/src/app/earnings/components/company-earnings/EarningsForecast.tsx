import { Box, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { COMPONENT_LABELS } from '../../utils/constants';
import { EarningsData } from './CompanyEarningsData';
import { formatCurrencyBillion, formatCurrency } from '../../../../utils';
import { useEarningsForecastStyles } from './CompanyEarnings.styles';

interface EarningsForecastProps {
  nextEarnings: EarningsData;
  revenueEstimate: number;
  epsEstimate: number;
}

const EarningsForecast = ({
  nextEarnings,
  revenueEstimate,
  epsEstimate,
}: EarningsForecastProps) => {
  const styles = useEarningsForecastStyles();

  return (
    <CardLayout variant="grey" marginBottom={1} sx={styles.cardLayout}>
      <Box sx={styles.container}>
        <Typography variant="body1" sx={styles.titleText}>
          {COMPONENT_LABELS.Q4_2025_EARNINGS} in {nextEarnings.daysUntil}{' '}
          {COMPONENT_LABELS.IN_DAYS}
        </Typography>
        <Typography variant="body2" sx={styles.dateText}>
          {nextEarnings.date}
        </Typography>
        <Box sx={styles.separator} />
        <Box sx={styles.estimatesContainer}>
          <Box sx={styles.estimateButton}>
            <Typography variant="body2" sx={styles.estimateValue}>
              {formatCurrencyBillion(revenueEstimate)} ({COMPONENT_LABELS.EST})
            </Typography>
          </Box>
          <Box sx={styles.estimateButton}>
            <Typography variant="body2" sx={styles.estimateValue}>
              {formatCurrency(epsEstimate, 2)} ({COMPONENT_LABELS.EST})
            </Typography>
          </Box>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default EarningsForecast;

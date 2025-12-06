import { Box, Typography, Button } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { COMPONENT_LABELS } from '../../utils/constants';
import { EarningsWithActuals } from './CompanyEarningsData';
import {
  formatCurrencyBillion,
  formatCurrency,
  formatPercentageChange,
} from '../../../../utils';
import { useCurrentEarningsStyles } from './CompanyEarnings.styles';

interface CurrentEarningsProps {
  earnings: EarningsWithActuals;
}

const CurrentEarnings = ({ earnings }: CurrentEarningsProps) => {
  const styles = useCurrentEarningsStyles();

  return (
    <Box sx={styles.container}>
      {/* Title and Date outside the card */}
      <Box sx={styles.headerContainer}>
        <Typography variant="h6" sx={styles.titleText}>
          {earnings.quarter} Earnings
        </Typography>
        <Typography variant="body2" sx={styles.dateText}>
          {earnings.date}
        </Typography>
      </Box>

      {/* Card with metrics and button */}
      <CardLayout variant="grey" marginBottom={0} sx={styles.cardLayout}>
        <Box sx={styles.metricsContainer}>
          {/* Revenue Metric */}
          <Box sx={styles.metricRow}>
            <Typography variant="body2" sx={styles.metricLabel}>
              REV
            </Typography>
            <Box sx={styles.metricValuesContainer}>
              <Typography variant="body2" sx={styles.estimateValue}>
                {formatCurrencyBillion(earnings.revenueEstimate)} (
                {COMPONENT_LABELS.EST})
              </Typography>
              <Typography variant="body2" sx={styles.actualValue}>
                {formatCurrencyBillion(earnings.revenueActual)}
              </Typography>
              <Typography variant="body2" sx={styles.beatPercent}>
                {formatPercentageChange(earnings.revenueBeatPercent, 2)}
              </Typography>
            </Box>
          </Box>

          {/* EPS Metric */}
          <Box sx={styles.metricRow}>
            <Typography variant="body2" sx={styles.metricLabel}>
              EPS
            </Typography>
            <Box sx={styles.metricValuesContainer}>
              <Typography variant="body2" sx={styles.estimateValue}>
                {formatCurrency(earnings.epsEstimate, 2)} (
                {COMPONENT_LABELS.EST})
              </Typography>
              <Typography variant="body2" sx={styles.actualValue}>
                {formatCurrency(earnings.epsActual, 2)}
              </Typography>
              <Typography variant="body2" sx={styles.beatPercent}>
                {formatPercentageChange(earnings.epsBeatPercent, 2)}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Button sx={styles.transcriptButton}>
          {COMPONENT_LABELS.VIEW_LAST_TRANSCRIPT}
        </Button>
      </CardLayout>
    </Box>
  );
};

export default CurrentEarnings;

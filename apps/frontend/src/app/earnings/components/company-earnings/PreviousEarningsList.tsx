import { Box, Typography, Chip } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { EarningsWithActuals } from './CompanyEarningsData';
import {
  formatCurrencyBillion,
  formatCurrency,
  formatPercentageChange,
} from '../../../../utils';
import { usePreviousEarningsListStyles } from './CompanyEarnings.styles';

interface PreviousEarningsListProps {
  earnings: EarningsWithActuals[];
}

const PreviousEarningsList = ({ earnings }: PreviousEarningsListProps) => {
  const styles = usePreviousEarningsListStyles();

  return (
    <Box sx={styles.container}>
      <Typography variant="body1" sx={styles.title}>
        {COMPONENT_LABELS.PREVIOUS_EARNINGS}
      </Typography>
      <Box sx={styles.earningsList}>
        {earnings.map((earningsItem, index) => {
          const revenueIsPositive = earningsItem.revenueBeatPercent >= 0;
          const epsIsPositive = earningsItem.epsBeatPercent >= 0;

          return (
            <Box key={index} sx={styles.earningsCard}>
              {/* Column 1: Quarter and Date */}
              <Box sx={styles.column1}>
                <Typography variant="body1" sx={styles.quarterText}>
                  {earningsItem.quarter}
                </Typography>
                <Typography variant="body2" sx={styles.dateText}>
                  {earningsItem.date}
                </Typography>
              </Box>

              {/* Column 2: Beat Chips */}
              <Box sx={styles.column2}>
                <Chip
                  label={`Rev Beat ${formatPercentageChange(
                    earningsItem.revenueBeatPercent,
                    2
                  )}`}
                  sx={styles.getBeatChip(revenueIsPositive)}
                  size="small"
                />
                <Chip
                  label={`EPS Beat ${formatPercentageChange(
                    earningsItem.epsBeatPercent,
                    2
                  )}`}
                  sx={styles.getBeatChip(epsIsPositive)}
                  size="small"
                />
              </Box>

              {/* Column 3: Revenue Metrics */}
              <Box sx={styles.column3}>
                <Box sx={styles.metricColumn}>
                  <Typography variant="body2" sx={styles.metricLabel}>
                    Expected
                  </Typography>
                  <Typography variant="body2" sx={styles.metricValue}>
                    {formatCurrencyBillion(earningsItem.revenueEstimate)}
                  </Typography>
                </Box>
                <Box sx={styles.metricColumn}>
                  <Typography variant="body2" sx={styles.metricLabel}>
                    Actual
                  </Typography>
                  <Typography variant="body2" sx={styles.metricValue}>
                    {formatCurrencyBillion(earningsItem.revenueActual)}
                  </Typography>
                </Box>
              </Box>

              {/* Column 4: EPS Metrics */}
              <Box sx={styles.column4}>
                <Box sx={styles.metricColumn}>
                  <Typography variant="body2" sx={styles.metricLabel}>
                    Expected
                  </Typography>
                  <Typography variant="body2" sx={styles.metricValue}>
                    {formatCurrency(earningsItem.epsEstimate, 2)}
                  </Typography>
                </Box>
                <Box sx={styles.metricColumn}>
                  <Typography variant="body2" sx={styles.metricLabel}>
                    Actual
                  </Typography>
                  <Typography variant="body2" sx={styles.metricValue}>
                    {formatCurrency(earningsItem.epsActual, 2)}
                  </Typography>
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default PreviousEarningsList;

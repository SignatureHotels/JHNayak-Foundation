import { Box, Chip, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { PortfolioStocksUpcomingEarnings } from '@ef-workspace/shared-utility';
import {
  formatShortDate,
  formatCurrency,
  formatCurrencyTrillion,
} from '../../../../utils';
import { useUpcomingEarningCardStyles } from './UpcomingEarnings.styles';

interface UpcomingEarningCardProps {
  upcomingEarning: PortfolioStocksUpcomingEarnings;
}

const UpcomingEarningCard = ({ upcomingEarning }: UpcomingEarningCardProps) => {
  const styles = useUpcomingEarningCardStyles();
  const earningsDate = upcomingEarning.earnings_date || '';
  const estimatedEps = upcomingEarning.estimated_eps_usd || 0;

  return (
    <CardLayout>
      <Box sx={styles.root}>
        <Box sx={styles.companyContainer}>
          <Box sx={styles.companyTitle}>
            <Typography variant="body1" color="whiteText">
              {upcomingEarning.ticker || ''}
            </Typography>
            <Chip
              label={formatCurrencyTrillion(estimatedEps, 2)}
              variant="outlined"
              color="greyChip"
              size="small"
            />
          </Box>
          <Typography variant="body2" color="textSecondary">
            {upcomingEarning.company_name || ''}
          </Typography>
        </Box>
        <Box sx={styles.infoContainer}>
          <Typography variant="body2" color="textSecondary">
            {formatShortDate(earningsDate)}
          </Typography>
          <Box sx={styles.estimatedEarnings}>
            <Typography variant="body2" color="textSecondary">
              Est:
            </Typography>
            <Typography variant="body2" color="whiteText">
              {formatCurrency(estimatedEps, 2)}
            </Typography>
          </Box>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default UpcomingEarningCard;

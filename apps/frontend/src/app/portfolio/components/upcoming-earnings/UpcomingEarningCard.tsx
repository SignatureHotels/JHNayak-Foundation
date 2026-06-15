import { Box, Chip, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { PortfolioStocksUpcomingEarnings } from '@ef-workspace/shared-utility';
import {
  formatShortDate,
  formatCurrency,
  formatCurrencyCompact,
} from '../../../../utils';
import { useUpcomingEarningCardStyles } from './UpcomingEarnings.styles';
import { useNavigate } from 'react-router';

interface UpcomingEarningCardProps {
  upcomingEarning: PortfolioStocksUpcomingEarnings;
}

const UpcomingEarningCard = ({ upcomingEarning }: UpcomingEarningCardProps) => {
  const styles = useUpcomingEarningCardStyles();
  const navigate = useNavigate();
  const earningsDate = upcomingEarning.earnings_date || '';
  const marketCapUsd = upcomingEarning.market_cap_usd || 0;
  const estimatedEpsUsd = upcomingEarning.estimated_eps_usd || 0;

  const handleClick = () => {
    const ticker = upcomingEarning.canonical_ticker || upcomingEarning.ticker;
    if (ticker) {
      navigate(`/stock-analysis/insights?ticker=${encodeURIComponent(ticker)}`);
    }
  };

  return (
    <CardLayout>
      <Box sx={{ ...styles.root, cursor: 'pointer' }} onClick={handleClick}>
        <Box sx={styles.companyContainer}>
          <Box sx={styles.companyTitle}>
            <Typography variant="body1" color="whiteText">
              {upcomingEarning.canonical_ticker || upcomingEarning.ticker || ''}
            </Typography>
            <Chip
              label={formatCurrencyCompact(marketCapUsd, 2, false, true, 'USD')}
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
              {formatCurrency(estimatedEpsUsd, 2)}
            </Typography>
          </Box>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default UpcomingEarningCard;

import { Box, Chip, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { UpcomingEarningData } from '../../utils/types';
import { formatShortDate, formatCurrency } from '../../../../utils';
import { useUpcomingEarningCardStyles } from './UpcomingEarningCard.styles';

interface UpcomingEarningCardProps {
  upcomingEarning: UpcomingEarningData;
}

const UpcomingEarningCard = ({ upcomingEarning }: UpcomingEarningCardProps) => {
  const styles = useUpcomingEarningCardStyles();
  return (
    <CardLayout>
      <Box sx={styles.root}>
        <Box sx={styles.companyContainer}>
          <Box sx={styles.companyTitle}>
            <Typography variant="body1" color="whiteText">
              {upcomingEarning.ticker}
            </Typography>
            <Chip
              label={`${formatCurrency(upcomingEarning.estimatedEarnings, 2)}T`}
              variant="outlined"
              color="greyChip"
              size="small"
            />
          </Box>
          <Typography variant="body2" color="textSecondary">
            {upcomingEarning.company}
          </Typography>
        </Box>
        <Box sx={styles.infoContainer}>
          <Typography variant="body2" color="textSecondary">
            {formatShortDate(upcomingEarning.date)}
          </Typography>
          <Box sx={styles.estimatedEarnings}>
            <Typography variant="body2" color="textSecondary">
              Est:
            </Typography>
            <Typography variant="body2" color="whiteText">
              {formatCurrency(upcomingEarning.estimatedEarnings, 2)}
            </Typography>
          </Box>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default UpcomingEarningCard;

import { Box, Chip, Typography, useTheme } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { UpcomingEarningData } from '../../utils/types';
import { formatShortDate, formatCurrency } from '../../../../utils';

const useUpcomingEarningCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      display: 'flex',
      flexDirection: 'row',
      ...commonStyles.flexAlignCenter,
    },
    companyContainer: {
      width: '50%',
    },
    infoContainer: {
      width: '50%',
      ...commonStyles.flexColumnGap(1),
      ...commonStyles.flexAlignEnd,
    },
    companyTitle: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1),
    },
    estimatedEarnings: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
  };
};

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

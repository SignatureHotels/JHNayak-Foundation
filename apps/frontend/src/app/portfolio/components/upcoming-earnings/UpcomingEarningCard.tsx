import { Box, Chip, Typography, useTheme } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { UpcomingEarningData } from '../../utils/types';

const useUpcomingEarningCardStyles = () => {
  const theme = useTheme();
  return {
    root: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
    },
    companyContainer: {
      width: '50%',
    },
    infoContainer: {
      width: '50%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: theme.spacing(1),
    },
    companyTitle: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
      marginBottom: theme.spacing(1),
    },
    estimatedEarnings: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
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
              label={`$${upcomingEarning.estimatedEarnings}T`}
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
            {upcomingEarning.date.toLocaleDateString()}
          </Typography>
          <Box sx={styles.estimatedEarnings}>
            <Typography variant="body2" color="textSecondary">
              Est:
            </Typography>
            <Typography variant="body2" color="whiteText">
              ${upcomingEarning.estimatedEarnings}
            </Typography>
          </Box>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default UpcomingEarningCard;

import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import UpcomingEarningCard from './UpcomingEarningCard';
import { mdiNewspaper } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import Icon from '@mdi/react';
import { upcomingEarningData } from '../../dummy-data/upcoming-earning-data';

const useUpcomingEarningsStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    headerStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    iconColor: themeColors.white,
    earningsList: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.paddingTop(2),
    },
  };
};

const UpcomingEarnings = () => {
  const styles = useUpcomingEarningsStyles();

  return (
    <CardLayout height="100%">
      <Stack direction="row" sx={styles.headerStack}>
        <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
        <Typography variant="h3" color="whiteText">
          Upcoming Earnings
        </Typography>
      </Stack>
      <Box sx={styles.earningsList}>
        {upcomingEarningData.map((upcomingEarning) => (
          <UpcomingEarningCard
            key={upcomingEarning.ticker}
            upcomingEarning={upcomingEarning}
          />
        ))}
      </Box>
    </CardLayout>
  );
};

export default UpcomingEarnings;

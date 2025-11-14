import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import UpcomingEarningCard from './UpcomingEarningCard';
import { mdiNewspaper } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import Icon from '@mdi/react';
import { upcomingEarningData } from '../../dummy-data/upcoming-earning-data';

const UpcomingEarnings = () => {
  return (
    <CardLayout height={'100%'}>
      <Stack direction="row" alignItems="center" gap={1}>
        <Icon path={mdiNewspaper} size={1} color={themeColors.white} />
        <Typography variant="h3" color="whiteText">
          Upcoming Earnings
        </Typography>
      </Stack>
      <Box paddingTop={2} display="flex" flexDirection="column" gap={2}>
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

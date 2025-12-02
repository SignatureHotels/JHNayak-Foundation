import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { UpcomingEarningCard } from './';
import { mdiNewspaper } from '@mdi/js';
import Icon from '@mdi/react';
import { upcomingEarningData } from '../../dummy-data/upcoming-earning-data';
import { useUpcomingEarningsStyles } from './UpcomingEarnings.styles';
import { UpcomingEarningData } from '../../utils/types';

interface UpcomingEarningsProps {
  data?: UpcomingEarningData[];
}

const UpcomingEarnings = ({
  data = upcomingEarningData,
}: UpcomingEarningsProps) => {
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
        {data.map((upcomingEarning, index) => (
          <UpcomingEarningCard
            key={`${upcomingEarning.ticker}-${index}`}
            upcomingEarning={upcomingEarning}
          />
        ))}
      </Box>
    </CardLayout>
  );
};

export default UpcomingEarnings;

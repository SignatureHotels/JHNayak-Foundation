import React from 'react';
import { Box, useTheme } from '@mui/material';
import { ComponentColors, ComponentLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { SectionHeader } from '../../../../components/section-header';
import { UpcomingEvent } from '../../utils/types';
import ListItem from './ListItem';

const useUpcomingEventsCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    rightCard: {
      flex: 1,
      ...commonStyles.backgroundColor(ComponentColors.BG_GREY1),
      minHeight: 0,
      ...commonStyles.flexColumnGap(0),
      padding: theme.spacing(2),
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    listContainer: {
      ...commonStyles.flexColumnGap(1.5),
    },
  };
};

interface UpcomingEventsCardProps {
  events: UpcomingEvent[];
}

const UpcomingEventsCard: React.FC<UpcomingEventsCardProps> = ({ events }) => {
  const styles = useUpcomingEventsCardStyles();

  return (
    <CardLayout variant="black" sx={styles.rightCard}>
      <SectionHeader title={ComponentLabels.UPCOMING_EVENTS} innerHeader />
      <Box sx={styles.listContainer}>
        {events.map((event) => (
          <ListItem key={event.id} item={event} />
        ))}
      </Box>
    </CardLayout>
  );
};

export default UpcomingEventsCard;


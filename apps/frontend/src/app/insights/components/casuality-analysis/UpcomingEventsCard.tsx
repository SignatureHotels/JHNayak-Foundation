import React from 'react';
import { Box } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { UpcomingEvent } from '../../utils/types';
import { ListItem } from './';
import { useUpcomingEventsCardStyles } from './UpcomingEventsCard.styles';

interface UpcomingEventsCardProps {
  events: UpcomingEvent[];
}

const UpcomingEventsCard: React.FC<UpcomingEventsCardProps> = ({ events }) => {
  const styles = useUpcomingEventsCardStyles();

  return (
    <CardLayout variant="black" sx={styles.rightCard}>
      <SectionHeader title={COMPONENT_LABELS.UPCOMING_EVENTS} innerHeader />
      <Box sx={styles.listContainer}>
        {events.map((event) => (
          <ListItem key={event.id} item={event} />
        ))}
      </Box>
    </CardLayout>
  );
};

export default UpcomingEventsCard;

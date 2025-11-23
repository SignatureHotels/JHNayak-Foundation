import React from 'react';
import { Box, Typography } from '@mui/material';
import { EventData } from '../../utils/types';
import { formatShortDate } from '../../../../utils';
import { useEventCardStyles } from './EventCard.styles';

interface EventCardProps {
  event: EventData;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const styles = useEventCardStyles();

  return (
    <Box sx={styles.eventItem}>
      <Typography variant="body2" sx={styles.source}>
        {event.source}
      </Typography>
      <Typography variant="body2" sx={styles.headline}>
        {event.headline}
      </Typography>
      <Typography variant="body2" sx={styles.dateTime}>
        {formatShortDate(event.date)} {event.time}
      </Typography>
    </Box>
  );
};

export default EventCard;


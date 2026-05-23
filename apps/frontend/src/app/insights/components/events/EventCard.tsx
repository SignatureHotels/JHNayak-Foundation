import React from 'react';
import { Box, Typography } from '@mui/material';
import { EventData } from '../../utils/types';
import { formatShortDate } from '../../../../utils';
import { useEventCardStyles } from './Events.styles';

interface EventCardProps {
  event: EventData;
}

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const styles = useEventCardStyles();
  const isClickable = !!event.url;

  return (
    <Box
      component={isClickable ? 'a' : 'div'}
      href={isClickable ? event.url || undefined : undefined}
      target={isClickable ? '_blank' : undefined}
      rel={isClickable ? 'noopener noreferrer' : undefined}
      sx={{
        ...styles.eventItem,
        textDecoration: 'none',
        cursor: isClickable ? 'pointer' : 'default',
        '&:hover': {
          backgroundColor: isClickable ? 'rgba(255, 255, 255, 0.05)' : undefined,
        },
      }}
    >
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

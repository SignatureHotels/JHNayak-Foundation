import React from 'react';
import { Box, Typography, useTheme, alpha } from '@mui/material';
import { EventData } from '../../utils/types';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { formatShortDate } from '../../../../utils';

const useEventCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    eventItem: {
      ...commonStyles.flexColumnGap(0),
      position: 'relative',
      minHeight: theme.spacing(10),
    },
    source: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      ...commonStyles.mb(1),
    },
    headline: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      lineHeight: 1.5,
      ...commonStyles.mb(1),
      flex: 1,
    },
    dateTime: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      alignSelf: 'flex-end',
      marginTop: 'auto',
    },
  };
};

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


import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { EventData } from '../../utils/types';
import {
  ComponentColors,
  FontSizes,
  FontWeights,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useEventCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    eventItem: {
      ...commonStyles.flexColumnGap(0),
      position: 'relative',
      minHeight: '80px',
    },
    source: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
      ...commonStyles.mb(1),
    },
    headline: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.SEMIBOLD,
      lineHeight: 1.5,
      ...commonStyles.mb(1),
      flex: 1,
    },
    dateTime: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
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
      <Typography variant="body2" color="whiteText" sx={styles.source}>
        {event.source}
      </Typography>
      <Typography variant="body2" color="whiteText" sx={styles.headline}>
        {event.headline}
      </Typography>
      <Typography variant="body2" color="whiteText" sx={styles.dateTime}>
        {event.date} {event.time}
      </Typography>
    </Box>
  );
};

export default EventCard;


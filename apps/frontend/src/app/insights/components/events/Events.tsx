import { Box, useTheme } from '@mui/material';
import { eventsData } from '../../mock-data/events';
import { ComponentColors, ComponentLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { SectionHeader } from '../../../../components/section-header';
import EventCard from './EventCard';

const useEventsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.backgroundColor(ComponentColors.BG_BLACK),
      flex: 1,
      minHeight: 0,
      width: '320px',
      maxHeight: '880px',
      overflowY: 'auto',
      padding: theme.spacing(2),
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      ...commonStyles.mt(3),
      // Hide scrollbar for Chrome, Safari and Opera
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      // Hide scrollbar for IE, Edge and Firefox
      scrollbarWidth: 'none', // Firefox
      msOverflowStyle: 'none', // IE and Edge
    },
    divider: {
      height: '1px',
      ...commonStyles.backgroundColor(ComponentColors.BORDER_DEFAULT),
      ...commonStyles.my(2),
    },
    eventsList: {
      ...commonStyles.flexColumnGap(2),
    },
  };
};

const Events = () => {
  const styles = useEventsStyles();

  return (
    <CardLayout variant="black" sx={styles.container}>
      <SectionHeader title={ComponentLabels.EVENTS} innerHeader />
      <Box sx={styles.divider} />
      <Box sx={styles.eventsList}>
        {eventsData.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </Box>
    </CardLayout>
  );
};

export default Events;

import { Box } from '@mui/material';
import { eventsData } from '../../mock-data/events';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { EventCard } from './';
import { useEventsStyles } from './Events.styles';

interface EventsProps {
  stockId: number;
}

const Events = ({ stockId }: EventsProps) => {
  const styles = useEventsStyles();

  // TODO: Replace mock data with API call using stockId
  // const { data: events = [] } = useStockEvents(stockId);

  return (
    <CardLayout variant="black" sx={styles.container}>
      <SectionHeader title={COMPONENT_LABELS.EVENTS} innerHeader />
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

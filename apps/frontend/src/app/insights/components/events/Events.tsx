import { Box } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { EventCard } from './';
import { useEventsStyles } from './Events.styles';
import { usePortfolioNews } from '../../../../api-hooks/portfolio/usePortfolioNews';
import { EventData } from '../../utils/types';

interface EventsProps {
  stockId: number;
}

const Events = ({ stockId }: EventsProps) => {
  const styles = useEventsStyles();
  // Assuming portfolioId is 1 for now (same pattern as alerts reuse)
  const { data: news = [], isLoading } = usePortfolioNews(1);

  const filteredNews: EventData[] = news
    .filter((item) => !stockId || item.stock_id === stockId)
    .filter((item) => {
      // Optional filter to include items that look like events/news
      const text =
        (item.headline || '') + ' ' + (item.description || '');
      const lower = text.toLowerCase();
      return lower.includes('news') || lower.includes('event') || true;
    })
    .map((item) => {
      const dt = item.published_date ? new Date(item.published_date) : null;
      const dateString =
        dt && !isNaN(dt.getTime())
          ? dt.toISOString()
          : item.published_date || '';
      const timeString =
        dt && !isNaN(dt.getTime())
          ? dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : '';
      return {
        id: String(item.news_id ?? item.headline ?? Math.random()),
        source: item.source || 'News',
        headline: item.headline || item.description || '',
        date: dateString,
        time: timeString,
      };
    });

  return (
    <CardLayout variant="black" sx={styles.container}>
      <SectionHeader title={`${COMPONENT_LABELS.EVENTS} & News`} innerHeader />
      <Box sx={styles.divider} />
      <Box sx={styles.eventsList}>
        {isLoading && <Box sx={styles.statusText}>Loading...</Box>}
        {!isLoading && filteredNews.length === 0 && (
          <Box sx={styles.statusText}>No events or news available</Box>
        )}
        {!isLoading &&
          filteredNews.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
      </Box>
    </CardLayout>
  );
};

export default Events;

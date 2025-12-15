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
  // Using portfolio news (portfolioId = 1) and filtering by stockId
  // Note: This only shows news for stocks in portfolio 1. For all events for a stock,
  // consider using useStocksEvents(stockId) instead.
  // Fetch only when component scrolls into view to reduce initial load
  const { data: news = [], isLoading, ref } = usePortfolioNews(1, true);

  const filteredNews: EventData[] = news
    .filter((item) => {
      // Filter by stockId - only show items matching this stock
      if (!stockId) return false;
      return item.stock_id === stockId;
    })
    .sort((a, b) => {
      // Sort by published_date descending (newest first)
      const dateA = a.published_date ? new Date(a.published_date).getTime() : 0;
      const dateB = b.published_date ? new Date(b.published_date).getTime() : 0;
      return dateB - dateA;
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
    <Box ref={ref}>
      <CardLayout variant="black" sx={styles.container}>
        <Box sx={styles.contentWrapper}>
          <SectionHeader
            title={`${COMPONENT_LABELS.EVENTS} & News`}
            innerHeader
          />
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
        </Box>
      </CardLayout>
    </Box>
  );
};

export default Events;

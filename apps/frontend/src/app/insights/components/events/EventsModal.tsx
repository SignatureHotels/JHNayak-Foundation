import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  alpha,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose, mdiMagnify } from '@mdi/js';
import { format, isAfter, isBefore } from 'date-fns';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { themeColors } from '../../../../theme/palette';
import { parseCalendarDateFromTimestampText } from '../../../../utils';
import { useStockCausalityNewsFeed } from '../../../../api-hooks/insights/useStockCausalityNewsFeed';
import { useStocksEvents } from '../../../../api-hooks/insights/useStocksEvents';
import { EventData } from '../../utils/types';
import EventCard from './EventCard';
import { useEventsStyles } from './Events.styles';

interface EventsModalProps {
  open: boolean;
  onClose: () => void;
  stockId: number;
  initialStartDate?: string;
  initialEndDate?: string;
}

const dateInputValue = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : format(date, 'yyyy-MM-dd');
};

const toStartIso = (value: string) => {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

const toEndIso = (value: string) => {
  if (!value) return undefined;
  const date = new Date(`${value}T23:59:59.999`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

const newsTimestampForDisplay = (published: unknown, fetched: unknown) => {
  const pub = typeof published === 'string' ? published.trim() : '';
  const fet = typeof fetched === 'string' ? fetched.trim() : '';
  return pub || fet || '';
};

const sortTimeFromRawTimestamp = (raw: string) => {
  if (!raw) return 0;
  const cal = parseCalendarDateFromTimestampText(raw);
  if (cal) return cal.getTime();
  const t = new Date(raw).getTime();
  return Number.isNaN(t) ? 0 : t;
};

const isWithinDateRange = (
  rawDate: string,
  startDate?: string,
  endDate?: string
) => {
  const time = sortTimeFromRawTimestamp(rawDate);
  if (!time) return false;
  const date = new Date(time);
  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;

  if (start && isBefore(date, start)) return false;
  if (end && isAfter(date, end)) return false;
  return true;
};

const matchesSearch = (event: EventData, search: string) => {
  const query = search.trim().toLowerCase();
  if (!query) return true;
  return [event.source, event.headline, event.date, event.time, event.url]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(query));
};

const EventsModal = ({
  open,
  onClose,
  stockId,
  initialStartDate,
  initialEndDate,
}: EventsModalProps) => {
  const styles = useEventsStyles();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [fromDate, setFromDate] = useState(dateInputValue(initialStartDate));
  const [toDate, setToDate] = useState(dateInputValue(initialEndDate));
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!open) return;
    setFromDate(dateInputValue(initialStartDate));
    setToDate(dateInputValue(initialEndDate));
  }, [open, initialStartDate, initialEndDate]);

  const startDate = useMemo(() => toStartIso(fromDate), [fromDate]);
  const endDate = useMemo(() => toEndIso(toDate), [toDate]);

  const {
    data: causalityNews = [],
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useStockCausalityNewsFeed(stockId, 100, open, {
    tab: 'direct',
    startDate,
    endDate,
  });

  const { data: stockEvents = [], isLoading: isEventsLoading } =
    useStocksEvents(stockId, open);

  const modalEvents = useMemo<EventData[]>(() => {
    const seenNewsKeys = new Set<string>();
    const mappedNews = causalityNews
      .filter((item) => {
        const url =
          typeof item.canonical_url === 'string' ? item.canonical_url.trim() : '';
        const key = url || `news_item_id:${String(item.news_item_id)}`;
        if (!key || seenNewsKeys.has(key)) return false;
        seenNewsKeys.add(key);
        return true;
      })
      .map((item) => {
        const at = newsTimestampForDisplay(item.published_at, item.fetched_at);
        const cal = parseCalendarDateFromTimestampText(at);
        const dt =
          cal ??
          (at
            ? (() => {
                const parsed = new Date(at);
                return Number.isNaN(parsed.getTime()) ? null : parsed;
              })()
            : null);
        return {
          id: `news-${item.canonical_url || String(item.news_item_id)}`,
          source:
            (typeof item.source_name === 'string' && item.source_name.trim()) ||
            (typeof item.source_domain === 'string' && item.source_domain.trim()) ||
            'News',
          headline: (typeof item.headline === 'string' && item.headline) || '',
          date: at,
          time:
            dt && !Number.isNaN(dt.getTime())
              ? dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '',
          url: item.canonical_url,
        };
      });

    const seenEventIds = new Set<number>();
    const mappedEvents = stockEvents
      .filter((event) => {
        if (!event.event_id || seenEventIds.has(event.event_id)) return false;
        seenEventIds.add(event.event_id);
        return true;
      })
      .map((event) => {
        const dt = event.event_time ? new Date(event.event_time) : null;
        return {
          id: `event-${String(event.event_id)}`,
          source: event.event_source || 'Event',
          headline: event.event_description || '',
          date:
            dt && !Number.isNaN(dt.getTime())
              ? dt.toISOString()
              : event.event_time || '',
          time:
            dt && !Number.isNaN(dt.getTime())
              ? dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '',
        };
      });

    return [...mappedNews, ...mappedEvents]
      .filter((item) => isWithinDateRange(item.date, startDate, endDate))
      .filter((item) => matchesSearch(item, search))
      .sort((a, b) => sortTimeFromRawTimestamp(b.date) - sortTimeFromRawTimestamp(a.date));
  }, [causalityNews, stockEvents, startDate, endDate, search]);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    const distanceFromBottom =
      target.scrollHeight - target.scrollTop - target.clientHeight;
    if (distanceFromBottom < 160 && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const clearFilters = () => {
    setSearch('');
  };

  const isInitialLoading = isLoading || isEventsLoading;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen
      maxWidth={false}
      PaperProps={{
        sx: {
          backgroundColor: themeColors.black,
          color: themeColors.white,
          overflow: 'hidden',
        },
      }}
    >
      <DialogContent
        sx={{
          p: { xs: 1.5, md: 3 },
          height: '100%',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        <CardLayout
          variant="black"
          height="100%"
          sx={{
            height: '100%',
            minHeight: 0,
            p: { xs: 2, md: 3 },
            boxSizing: 'border-box',
            overflow: 'hidden',
            '& > div': {
              height: '100%',
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            },
          }}
        >
          <SectionHeader
            title="Events & News"
            innerHeader
            rightComponent={
              <IconButton onClick={onClose} sx={{ color: themeColors.white }}>
                <Icon path={mdiClose} size={1} />
              </IconButton>
            }
          />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                md: '180px 180px minmax(260px, 520px) auto',
              },
              gap: 1.5,
              alignItems: 'center',
              justifyContent: 'start',
              flexShrink: 0,
            }}
          >
            <TextField
              type="date"
              label="From"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              InputLabelProps={{ shrink: true }}
              size="small"
              sx={styles.modalTextField}
            />
            <TextField
              type="date"
              label="To"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
              InputLabelProps={{ shrink: true }}
              size="small"
              sx={styles.modalTextField}
            />
            <TextField
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search events and news"
              size="small"
              sx={styles.modalTextField}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Icon
                      path={mdiMagnify}
                      size={0.8}
                      color={alpha(themeColors.white, 0.55)}
                    />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              onClick={clearFilters}
              sx={{
                color: themeColors.white,
                borderColor: alpha(themeColors.white, 0.25),
                whiteSpace: 'nowrap',
                height: 40,
                width: { xs: '100%', md: 'auto' },
              }}
              variant="outlined"
            >
              Clear
            </Button>
          </Box>

          <Box sx={styles.divider} />

          <Box
            ref={scrollRef}
            onScroll={handleScroll}
            sx={{
              ...styles.eventsList,
              flex: 1,
              flexBasis: 0,
              minHeight: 0,
              px: { xs: 0, md: 1 },
              pb: 1,
              gap: 2,
            }}
          >
            {isInitialLoading && <Box sx={styles.statusText}>Loading...</Box>}
            {!isInitialLoading && modalEvents.length === 0 && (
              <Box sx={styles.statusText}>No events or news available</Box>
            )}
            {!isInitialLoading &&
              modalEvents.map((event) => <EventCard key={event.id} event={event} />)}
            {isFetchingNextPage && (
              <Typography sx={{ color: alpha(themeColors.white, 0.65), py: 2 }}>
                Loading more...
              </Typography>
            )}
          </Box>
        </CardLayout>
      </DialogContent>
    </Dialog>
  );
};

export default EventsModal;

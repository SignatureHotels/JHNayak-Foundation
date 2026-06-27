import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  InputAdornment,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  alpha,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose, mdiMagnify } from '@mdi/js';
import { format, isAfter, isBefore } from 'date-fns';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { themeColors } from '../../../../theme/palette';
import {
  mapNewsFeedItemToEventData,
  newsFeedDisplayTimestamp,
  newsTabToFeedKind,
  sortTimeFromNewsFeedItem,
} from '../../../../utils/news-feed';
import { useNewsFeed } from '../../../../api-hooks/news/useNewsFeed';
import { NewsTab } from '../../../news/utils/types';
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

const isWithinDateRange = (
  rawDate: string,
  startDate?: string,
  endDate?: string
) => {
  if (!rawDate) return false;
  const time = new Date(rawDate).getTime();
  if (Number.isNaN(time)) return false;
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
  const [activeTab, setActiveTab] = useState<NewsTab>('all');

  useEffect(() => {
    if (!open) return;
    setFromDate(dateInputValue(initialStartDate));
    setToDate(dateInputValue(initialEndDate));
    setActiveTab('all');
  }, [open, initialStartDate, initialEndDate]);

  const startDate = useMemo(() => toStartIso(fromDate), [fromDate]);
  const endDate = useMemo(() => toEndIso(toDate), [toDate]);
  const feedKind = newsTabToFeedKind(activeTab);

  const {
    data: feedItems = [],
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useNewsFeed(100, open, {
    scope: 'stock',
    stockId,
    kind: feedKind,
    startDate,
    endDate,
    search: search.trim() || undefined,
  });

  const modalEvents = useMemo<EventData[]>(() => {
    const seen = new Set<string>();
    return feedItems
      .filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return isWithinDateRange(
          newsFeedDisplayTimestamp(item),
          startDate,
          endDate
        );
      })
      .sort((a, b) => sortTimeFromNewsFeedItem(b) - sortTimeFromNewsFeedItem(a))
      .map(mapNewsFeedItemToEventData)
      .filter((item) => matchesSearch(item, search));
  }, [feedItems, startDate, endDate, search]);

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

  const emptyLabel =
    activeTab === 'all'
      ? 'events or news'
      : activeTab === 'news'
        ? 'news'
        : 'events';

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

          <Box sx={styles.modalHeaderRow}>
            <ToggleButtonGroup
              value={activeTab}
              exclusive
              onChange={(_event, value: NewsTab | null) => {
                if (value) setActiveTab(value);
              }}
              sx={styles.tabGroup}
            >
              <ToggleButton value="all" sx={styles.tabButton}>
                All
              </ToggleButton>
              <ToggleButton value="news" sx={styles.tabButton}>
                News
              </ToggleButton>
              <ToggleButton value="events" sx={styles.tabButton}>
                Events
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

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
            {isLoading && <Box sx={styles.statusText}>Loading...</Box>}
            {!isLoading && modalEvents.length === 0 && (
              <Box sx={styles.statusText}>No {emptyLabel} available</Box>
            )}
            {!isLoading &&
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

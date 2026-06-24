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
import { endOfDay, format, startOfDay } from 'date-fns';
import { ChatroomStocksAlerts } from '@ef-workspace/shared-utility';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { themeColors } from '../../../../theme/palette';
import {
  useChatroomStocksAlerts,
  AlertsCompactViewType,
  AlertsViewType,
} from '../../../../api-hooks/chatroom-listening/useChatroomStocksAlerts';
import { getTimeRange } from '../../utils/dateFilters';
import AlertsCard from './AlertsCard';
import { useAlertsStyles } from './Alerts.styles';

interface AlertsModalProps {
  open: boolean;
  onClose: () => void;
  stockId: number;
  timeFilter: string;
  selectedView: AlertsCompactViewType;
  customDateRange?: { start: Date | null; end: Date | null };
  onInfluencerClick?: (name: string) => void;
}

type NewsFeedTab = 'all' | 'news' | 'events';
type ModalFeedMode = 'alerts' | 'news';

const dateInputValue = (value?: Date | null) => {
  if (!value) return '';
  return Number.isNaN(value.getTime()) ? '' : format(value, 'yyyy-MM-dd');
};

const parseInputDate = (value: string, mode: 'start' | 'end') => {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return mode === 'start' ? startOfDay(date) : endOfDay(date);
};

const getInitialDateRange = (
  timeFilter: string,
  customDateRange?: { start: Date | null; end: Date | null }
) => {
  if (customDateRange?.start && customDateRange?.end) {
    return customDateRange;
  }

  const { startDate, endDate } = getTimeRange(timeFilter);
  return {
    start: new Date(startDate),
    end: new Date(endDate),
  };
};

const matchesSearch = (alert: ChatroomStocksAlerts & { url?: string }, search: string) => {
  const query = search.trim().toLowerCase();
  if (!query) return true;
  return [
    alert.alert_type,
    alert.description,
    alert.source,
    alert.severity,
    alert.alert_date,
    alert.url,
  ]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(query));
};

const emptyLabelForView = (view: AlertsViewType) => {
  switch (view) {
    case 'alerts':
      return 'alerts';
    case 'news':
      return 'news';
    case 'events':
      return 'events';
    case 'all':
    default:
      return 'news or events';
  }
};

const initialModalState = (compactView: AlertsCompactViewType) => {
  if (compactView === 'alerts') {
    return { feedMode: 'alerts' as ModalFeedMode, newsTab: 'all' as NewsFeedTab };
  }
  return { feedMode: 'news' as ModalFeedMode, newsTab: 'all' as NewsFeedTab };
};

const AlertsModal = ({
  open,
  onClose,
  stockId,
  timeFilter,
  selectedView,
  customDateRange,
  onInfluencerClick,
}: AlertsModalProps) => {
  const styles = useAlertsStyles();
  const scrollRef = useRef<HTMLDivElement>(null);
  const initialDateRange = useMemo(
    () => getInitialDateRange(timeFilter, customDateRange),
    [timeFilter, customDateRange]
  );
  const [feedMode, setFeedMode] = useState<ModalFeedMode>('news');
  const [newsTab, setNewsTab] = useState<NewsFeedTab>('all');
  const [fromDate, setFromDate] = useState(dateInputValue(initialDateRange.start));
  const [toDate, setToDate] = useState(dateInputValue(initialDateRange.end));
  const [search, setSearch] = useState('');

  const apiView: AlertsViewType =
    feedMode === 'alerts' ? 'alerts' : newsTab;

  useEffect(() => {
    if (!open) return;
    const initial = initialModalState(selectedView);
    setFeedMode(initial.feedMode);
    setNewsTab(initial.newsTab);
    setFromDate(dateInputValue(initialDateRange.start));
    setToDate(dateInputValue(initialDateRange.end));
    setSearch('');
  }, [open, selectedView, initialDateRange]);

  const modalDateRange = useMemo(() => {
    const start = parseInputDate(fromDate, 'start');
    const end = parseInputDate(toDate, 'end');
    return { start, end };
  }, [fromDate, toDate]);

  const hasDateRange = !!modalDateRange.start && !!modalDateRange.end;
  const effectiveTimeFilter = hasDateRange ? 'custom' : timeFilter;
  const effectiveCustomRange = hasDateRange ? modalDateRange : customDateRange;

  const {
    data: alerts = [],
    total,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isInitialLoading,
  } = useChatroomStocksAlerts(
    stockId,
    100,
    open,
    effectiveTimeFilter,
    effectiveCustomRange,
    apiView,
    true // includeTotal for "Showing X of Y" in modal
  );

  const filteredAlerts = useMemo(() => {
    const seenIds = new Set<number>();
    return alerts
      .filter((alert) => {
        if (!alert.alert_id || seenIds.has(alert.alert_id)) return false;
        seenIds.add(alert.alert_id);
        return true;
      })
      .filter((alert) => matchesSearch(alert, search));
  }, [alerts, search]);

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
            title="Alerts, News & Events"
            innerHeader
            rightComponent={
              <IconButton onClick={onClose} sx={{ color: themeColors.white }}>
                <Icon path={mdiClose} size={1} />
              </IconButton>
            }
          />

          <Box sx={styles.modalHeaderRow}>
            <ToggleButtonGroup
              value={feedMode === 'alerts' ? 'alerts' : null}
              exclusive
              onChange={(_event, value: 'alerts' | null) => {
                if (value) setFeedMode('alerts');
              }}
              sx={styles.modalAlertsTabGroup}
            >
              <ToggleButton value="alerts" sx={styles.tabButton}>
                Alerts
              </ToggleButton>
            </ToggleButtonGroup>
            <ToggleButtonGroup
              value={feedMode === 'news' ? newsTab : null}
              exclusive
              onChange={(_event, value: NewsFeedTab | null) => {
                if (!value) return;
                setFeedMode('news');
                setNewsTab(value);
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
                md: '180px 180px minmax(260px, 1fr) auto',
                lg: '180px 180px minmax(260px, 480px) auto',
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
              placeholder="Search alerts, news, events"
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

          <Box sx={styles.modalSummary}>
            <Typography variant="body2" sx={{ color: alpha(themeColors.white, 0.7) }}>
              Showing {filteredAlerts.length} of {total} records
            </Typography>
          </Box>

          <Box
            ref={scrollRef}
            onScroll={handleScroll}
            sx={{
              ...styles.alertsContainer,
              flex: 1,
              flexBasis: 0,
              minHeight: 0,
              px: { xs: 0, md: 1 },
              pb: 1,
            }}
          >
            {isInitialLoading ? (
              <Box sx={styles.loadingContainer}>Loading...</Box>
            ) : filteredAlerts.length === 0 ? (
              <Box sx={styles.emptyContainer}>
                No {emptyLabelForView(apiView)} available
              </Box>
            ) : (
              filteredAlerts.map((alert) => (
                <AlertsCard
                  key={`${alert.alert_id}-${alert.alert_type}`}
                  alert={alert}
                  onInfluencerClick={onInfluencerClick}
                />
              ))
            )}
            {isFetchingNextPage && (
              <Typography sx={{ color: alpha(themeColors.white, 0.65), p: 2 }}>
                Loading more...
              </Typography>
            )}
          </Box>
        </CardLayout>
      </DialogContent>
    </Dialog>
  );
};

export default AlertsModal;

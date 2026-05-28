import {
  Fragment,
  useCallback,
  useMemo,
  useState,
  useEffect,
  useRef,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { flushPortfolioCache } from '../../../../api/portfolio/portfolio';
import { useApiClient } from '../../../../providers/ApiClientProvider';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Drawer,
  IconButton,
  MenuItem,
  Popover,
  Select,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { ColDef, GetRowIdParams } from 'ag-grid-community';
import Icon from '@mdi/react';
import { mdiClose, mdiFormatListBulleted, mdiRefresh } from '@mdi/js';
import {
  StockIngestionJobProgress,
  UserPortfolio,
} from '@ef-workspace/shared-utility';
import CommonGrid from '../../../../components/common-grid/CommonGrid';
import { useStockIngestionJobs } from '../../../../api-hooks/portfolio/useStockIngestionJobs';
import { themeColors } from '../../../../theme/palette';

type StockIngestionJobsPanelProps = {
  open: boolean;
  onClose: () => void;
  portfolios: UserPortfolio[];
  /** When Core succeeds for one of these request IDs, `onTrackedJobCoreSuccess` runs (no snackbar). */
  trackedIngestionJobIds?: readonly number[];
  onTrackedJobCoreSuccess?: (job: StockIngestionJobProgress) => void;
  onTrackedJobCoreFailure?: (job: StockIngestionJobProgress) => void;
  /** After server cache flush + query invalidation (e.g. Core / Overall success). */
  onAfterCacheFlush?: () => void;
};

type StockIngestionJobRow = StockIngestionJobProgress & {
  portfolio_name: string;
  requested_tickers_label: string;
  child_jobs_summary: string;
  updated_at_label: string;
};

const POLLING_INTERVAL_OPTIONS = ['off', 5, 10, 15, 30] as const;
type PollingIntervalOption = (typeof POLLING_INTERVAL_OPTIONS)[number];

const formatDateTime = (value?: string | null) => {
  if (!value) {
    return 'N/A';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return 'N/A';
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
};

const formatTickerListForLabel = (tickers: string[]) => {
  if (!tickers || tickers.length === 0) {
    return 'N/A';
  }

  if (tickers.length <= 4) {
    return tickers.join(', ');
  }

  return `${tickers.slice(0, 4).join(', ')} +${tickers.length - 4} more`;
};

/** API may expose canonical tickers as snake_case or camelCase depending on serialization. */
const canonicalTickersFromJob = (job: StockIngestionJobProgress): string[] => {
  const j = job as StockIngestionJobProgress & { canonicalTickers?: string[] };
  const raw = j.canonical_tickers ?? j.canonicalTickers;
  return Array.isArray(raw)
    ? raw.map((s) => String(s).trim()).filter(Boolean)
    : [];
};

/** Prefer canonical per index for grid export / sort label; fall back to requested. */
const primaryTickerLabelsForJob = (job: StockIngestionJobProgress) => {
  const req = job.requested_tickers || [];
  const can = canonicalTickersFromJob(job);
  const n = Math.max(req.length, can.length);
  const labels: string[] = [];
  for (let i = 0; i < n; i++) {
    const c = can[i]?.trim();
    const r = req[i]?.trim();
    const main = c || r;
    if (main) labels.push(main);
  }
  return labels;
};

/** One row per index: bold line = canonical when present else requested; second line = requested when it differs from canonical. */
const zipIngestionTickerRows = (
  requestedTickers: string[],
  canonicalTickers: string[]
) => {
  const n = Math.max(requestedTickers.length, canonicalTickers.length);
  const rows: { main: string; sub?: string }[] = [];
  for (let i = 0; i < n; i++) {
    const req = requestedTickers[i]?.trim();
    const can = canonicalTickers[i]?.trim();
    const main = can || req || '';
    if (!main) continue;
    const sub = req && can && can !== req ? req : undefined;
    rows.push({ main, sub });
  }
  return rows;
};

const formatChildJobsSummary = (job: StockIngestionJobProgress) =>
  `${job.child_jobs_succeeded}/${job.child_jobs_total} succeeded • ${job.child_jobs_running} running • ${job.child_jobs_failed} failed`;

const isPipelineSuccessStatus = (status?: string | null) => {
  const s = status?.toLowerCase().replace(/_/g, ' ') ?? '';
  return ['success', 'succeeded', 'completed', 'complete'].includes(s);
};

const isPipelineFailureStatus = (status?: string | null) => {
  const s = status?.toLowerCase().replace(/_/g, ' ') ?? '';
  return ['failed', 'fail', 'failure', 'error'].includes(s);
};

const getStatusColor = (status?: string | null) => {
  const normalizedStatus = status?.toLowerCase() ?? '';

  if (
    ['success', 'succeeded', 'completed', 'complete'].includes(
      normalizedStatus
    )
  ) {
    return themeColors.green;
  }

  if (['failed', 'error'].includes(normalizedStatus)) {
    return themeColors.red;
  }

  if (['running', 'processing', 'started'].includes(normalizedStatus)) {
    return themeColors.lightBlue;
  }

  return themeColors.textSecondary;
};

const StatusCell = ({ value }: { value?: string | null }) => {
  const label = value ? value.replace(/_/g, ' ') : 'N/A';
  const statusColor = getStatusColor(value);

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        height: '100%',
      }}
    >
      <Box
        component="span"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 'fit-content',
          minWidth: 0,
          px: 1,
          py: 0.35,
          borderRadius: '999px',
          backgroundColor: `${statusColor}18`,
          border: `1px solid ${statusColor}33`,
          color: statusColor,
          fontSize: '0.72rem',
          lineHeight: 1,
          fontWeight: 600,
          letterSpacing: '0.01em',
          textTransform: 'capitalize',
        }}
      >
        {label}
      </Box>
    </Box>
  );
};

const TextWithTooltip = ({
  value,
  fallback = 'N/A',
  multiline = false,
}: {
  value?: string | null;
  fallback?: string;
  multiline?: boolean;
}) => {
  const label = value && value.trim().length > 0 ? value : fallback;

  return (
    <Tooltip title={label}>
      <Typography
        variant="body2"
        sx={{
          display: 'flex',
          alignItems: multiline ? 'flex-start' : 'center',
          height: '100%',
          lineHeight: 1.4,
          whiteSpace: multiline ? 'normal' : 'nowrap',
          overflow: 'hidden',
          textOverflow: multiline ? 'clip' : 'ellipsis',
          wordBreak: multiline ? 'break-word' : 'normal',
          py: multiline ? 1 : 0,
        }}
      >
        {label}
      </Typography>
    </Tooltip>
  );
};

/**
 * Full ticker list: scrollable in popover so 20+ symbols never blow up layout
 * or create a full-screen hover tooltip.
 */
const TickersDetailContent = ({
  rows,
  maxHeight = 'min(50vh, 360px)',
}: {
  rows: { main: string; sub?: string }[];
  maxHeight?: string;
}) => (
  <Box
    sx={{
      maxWidth: 400,
      maxHeight,
      overflowY: 'auto',
      py: 0.5,
      pr: 0.5,
      display: 'flex',
      flexDirection: 'column',
      gap: 0.75,
    }}
  >
    {rows.map((row, i) => (
      <Box
        key={`${row.main}-${i}`}
        sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}
      >
        <Box
          component="span"
          sx={{
            px: 1,
            py: 0.45,
            borderRadius: '999px',
            backgroundColor: 'rgba(255,255,255,0.08)',
            fontSize: '0.75rem',
            lineHeight: 1.25,
            width: 'fit-content',
            maxWidth: '100%',
            wordBreak: 'break-word',
          }}
        >
          {row.main}
        </Box>
        {row.sub ? (
          <Typography
            variant="caption"
            sx={{ opacity: 0.88, pl: 0.5, lineHeight: 1.35, wordBreak: 'break-word' }}
          >
            Requested: {row.sub}
          </Typography>
        ) : null}
      </Box>
    ))}
  </Box>
);

/** In-cell: show a few full rows; beyond this use summary + "view all" popover. */
const INLINE_TICKER_ROW_CAP = 3;

const TickersCell = ({
  requestId,
  requestedTickers,
  canonicalTickers,
}: {
  requestId?: number;
  requestedTickers: string[];
  canonicalTickers: string[];
}) => {
  const [listAnchor, setListAnchor] = useState<HTMLElement | null>(null);
  const rows = zipIngestionTickerRows(requestedTickers, canonicalTickers);
  if (!rows.length) {
    return <TextWithTooltip value="N/A" />;
  }

  const mainLabels = rows.map((r) => r.main);
  const summaryText = formatTickerListForLabel(mainLabels);
  const useCompactSummary = rows.length > INLINE_TICKER_ROW_CAP;

  const listOpen = Boolean(listAnchor);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 0.5,
        minWidth: 0,
        width: '100%',
        height: '100%',
        py: 0.5,
      }}
    >
      <Box sx={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
        {useCompactSummary ? (
          <Tooltip
            title="Open the list to see all symbols and requested aliases"
            enterDelay={400}
          >
            <Box>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  lineHeight: 1.35,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  wordBreak: 'break-word',
                }}
              >
                {summaryText}
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: themeColors.textSecondary, display: 'block', mt: 0.15 }}
              >
                {rows.length} symbols — use list
              </Typography>
            </Box>
          </Tooltip>
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 0.35,
              minWidth: 0,
            }}
          >
            {rows.map((row, idx) => (
              <Box key={`${row.main}-${idx}`} sx={{ minWidth: 0 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    lineHeight: 1.25,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {row.main}
                </Typography>
                {row.sub ? (
                  <Typography
                    variant="caption"
                    sx={{
                      display: 'block',
                      color: themeColors.textSecondary,
                      lineHeight: 1.2,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Requested: {row.sub}
                  </Typography>
                ) : null}
              </Box>
            ))}
          </Box>
        )}
      </Box>

      <IconButton
        type="button"
        size="small"
        onClick={(e) => {
          e.stopPropagation();
          setListAnchor(e.currentTarget);
        }}
        aria-label={
          requestId != null
            ? `View all ${rows.length} tickers for request ${requestId}`
            : `View all ${rows.length} tickers`
        }
        sx={{
          flexShrink: 0,
          color: themeColors.lightBlue,
          p: 0.35,
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.06)' },
        }}
      >
        <Icon path={mdiFormatListBulleted} size={0.8} />
      </IconButton>

      <Popover
        open={listOpen}
        anchorEl={listAnchor}
        onClose={() => setListAnchor(null)}
        onClick={(e) => e.stopPropagation()}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              backgroundColor: themeColors.grey2,
              border: `1px solid ${themeColors.grey3}`,
              maxWidth: 440,
            },
          },
        }}
      >
        <Box sx={{ p: 1.5, pt: 1 }}>
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 600, mb: 1, color: themeColors.primaryText }}
          >
            {rows.length} ticker{rows.length === 1 ? '' : 's'}
            {requestId != null ? ` · request ${requestId}` : ''}
          </Typography>
          <TickersDetailContent rows={rows} />
        </Box>
      </Popover>
    </Box>
  );
};

const StockIngestionJobsPanel = ({
  open,
  onClose,
  portfolios,
  trackedIngestionJobIds = [],
  onTrackedJobCoreSuccess,
  onTrackedJobCoreFailure,
  onAfterCacheFlush,
}: StockIngestionJobsPanelProps) => {
  const [pollingIntervalSec, setPollingIntervalSec] =
    useState<PollingIntervalOption>(10);
  const pollingIntervalMs =
    pollingIntervalSec === 'off' ? false : pollingIntervalSec * 1000;

  const {
    data: jobs = [],
    isLoading,
    isRefetching,
    error,
    refetch,
    dataUpdatedAt,
  } = useStockIngestionJobs(
    50,
    pollingIntervalMs,
    Boolean(open || trackedIngestionJobIds.length > 0),
    trackedIngestionJobIds
  );

  const queryClient = useQueryClient();
  const apiClient = useApiClient();
  const previousJobsObj = useRef<Record<number, string>>({});
  const previousCoreByRequestId = useRef<Record<number, string>>({});
  const coreSnapshotsInitialized = useRef(false);
  const announcedCoreSuccessRequestIds = useRef<Set<number>>(new Set());
  const announcedCoreFailureRequestIds = useRef<Set<number>>(new Set());

  const [coreSuccessSnackbarOpen, setCoreSuccessSnackbarOpen] = useState(false);
  const [coreSuccessSnackbarMessage, setCoreSuccessSnackbarMessage] =
    useState('');

  useEffect(() => {
    if (!jobs.length || !apiClient) return;

    const flushOnce = (flag: { v: boolean }) => {
      if (flag.v) return;
      flag.v = true;
      flushPortfolioCache(apiClient)
        .then(() => {
          queryClient.invalidateQueries({ queryKey: ['portfolio'] });
          queryClient.invalidateQueries({ queryKey: ['user'] });
          onAfterCacheFlush?.();
        })
        .catch((err) => {
          console.error('Failed to flush cache', err);
          onAfterCacheFlush?.();
        });
    };

    if (!coreSnapshotsInitialized.current) {
      jobs.forEach((job) => {
        previousJobsObj.current[job.request_id] =
          job.overall_status ?? 'Started';
        previousCoreByRequestId.current[job.request_id] = job.core_status ?? '';
      });
      coreSnapshotsInitialized.current = true;
      return;
    }

    const flushFlag = { v: false };
    const currentJobsObj: Record<number, string> = {};
    const coreSuccessLabels: string[] = [];

    jobs.forEach((job) => {
      const id = job.request_id;
      currentJobsObj[id] = job.overall_status ?? 'Started';

      const previousOverall = previousJobsObj.current[id];
      const normalizedOverall = (job.overall_status || '').toLowerCase();

      if (
        previousOverall &&
        previousOverall.toLowerCase() !== normalizedOverall &&
        isPipelineSuccessStatus(job.overall_status)
      ) {
        flushOnce(flushFlag);
      }

      const hadCoreSnapshot = Object.prototype.hasOwnProperty.call(
        previousCoreByRequestId.current,
        id
      );
      const prevCore = hadCoreSnapshot
        ? previousCoreByRequestId.current[id]
        : undefined;
      const currCore = job.core_status ?? '';

      const isTrackedJob =
        !!onTrackedJobCoreSuccess &&
        trackedIngestionJobIds.length > 0 &&
        trackedIngestionJobIds.includes(id);

      /** Fire when Core becomes success: either we saw a prior non-success core, or this tracked job appears already Core-success (missed intermediate polls). */
      const coreTransitionedToSuccess =
        isPipelineSuccessStatus(currCore) &&
        !announcedCoreSuccessRequestIds.current.has(id) &&
        (hadCoreSnapshot
          ? !isPipelineSuccessStatus(prevCore ?? '')
          : isTrackedJob && isPipelineSuccessStatus(currCore));

      if (coreTransitionedToSuccess) {
        announcedCoreSuccessRequestIds.current.add(id);
        flushOnce(flushFlag);
        if (isTrackedJob) {
          onTrackedJobCoreSuccess(job);
        } else if (!onTrackedJobCoreSuccess) {
          const labels = primaryTickerLabelsForJob(job);
          coreSuccessLabels.push(
            labels.length > 0 ? labels.join(', ') : `request ${id}`
          );
        }
      }

      const coreTransitionedToFailure =
        isPipelineFailureStatus(currCore) &&
        !announcedCoreFailureRequestIds.current.has(id) &&
        (hadCoreSnapshot
          ? !isPipelineFailureStatus(prevCore ?? '')
          : isTrackedJob && isPipelineFailureStatus(currCore));

      if (coreTransitionedToFailure) {
        announcedCoreFailureRequestIds.current.add(id);
        if (isTrackedJob) {
          onTrackedJobCoreFailure?.(job);
        }
      }

      previousCoreByRequestId.current[id] = currCore;
    });

    previousJobsObj.current = currentJobsObj;

    if (coreSuccessLabels.length > 0) {
      const tickersText =
        coreSuccessLabels.length === 1
          ? coreSuccessLabels[0]
          : `${coreSuccessLabels.length} jobs (${coreSuccessLabels
            .slice(0, 2)
            .join('; ')}${coreSuccessLabels.length > 2 ? '…' : ''})`;
      setCoreSuccessSnackbarMessage(
        `Core pipeline succeeded for ${tickersText}. Stock data is saved — open this portfolio or find the ticker under its country in Market Stocks.`
      );
      setCoreSuccessSnackbarOpen(true);
    }
  }, [
    jobs,
    apiClient,
    queryClient,
    onTrackedJobCoreFailure,
    onTrackedJobCoreSuccess,
    trackedIngestionJobIds,
    onAfterCacheFlush,
  ]);

  const portfolioNameById = useMemo(
    () =>
      new Map(
        portfolios.map((portfolio) => [
          portfolio.portfolio_id,
          portfolio.portfolio_name,
        ])
      ),
    [portfolios]
  );

  const rowData = useMemo<StockIngestionJobRow[]>(
    () =>
      jobs.map((job) => {
        const canonical_tickers = canonicalTickersFromJob(job);
        const jobNorm: StockIngestionJobProgress = {
          ...job,
          canonical_tickers,
        };
        return {
          ...jobNorm,
          portfolio_name:
            (job.portfolio_id
              ? portfolioNameById.get(job.portfolio_id)
              : undefined) ?? `Portfolio #${job.portfolio_id ?? 'N/A'}`,
          requested_tickers_label: formatTickerListForLabel(
            primaryTickerLabelsForJob(jobNorm)
          ),
          child_jobs_summary: formatChildJobsSummary(jobNorm),
          updated_at_label: formatDateTime(jobNorm.updated_at),
        };
      }),
    [jobs, portfolioNameById]
  );
  const getRowId = useCallback(
    (params: GetRowIdParams<StockIngestionJobRow>) =>
      String(params.data.request_id),
    []
  );

  const columnDefs = useMemo<ColDef<StockIngestionJobRow>[]>(
    () => [
      {
        field: 'request_id',
        headerName: 'Request',
        minWidth: 110,
        maxWidth: 120,
      },
      {
        field: 'portfolio_name',
        headerName: 'Portfolio',
        minWidth: 170,
        flex: 1,
      },
      {
        field: 'requested_tickers_label',
        headerName: 'Tickers',
        minWidth: 240,
        flex: 1.6,
        autoHeight: true,
        wrapText: true,
        cellRenderer: ({ data }: { data?: StockIngestionJobRow }) => (
          <TickersCell
            requestId={data?.request_id}
            requestedTickers={data?.requested_tickers || []}
            canonicalTickers={data ? canonicalTickersFromJob(data) : []}
          />
        ),
      },
      {
        field: 'overall_status',
        headerName: 'Overall',
        minWidth: 108,
        maxWidth: 126,
        cellRenderer: ({ value }: { value?: string | null }) => (
          <StatusCell value={value} />
        ),
      },
      {
        field: 'core_status',
        headerName: 'Core',
        minWidth: 96,
        maxWidth: 118,
        cellRenderer: ({ value }: { value?: string | null }) => (
          <StatusCell value={value} />
        ),
      },
      {
        field: 'ai_status',
        headerName: 'AI',
        minWidth: 96,
        maxWidth: 118,
        cellRenderer: ({ value }: { value?: string | null }) => (
          <StatusCell value={value} />
        ),
      },
      {
        field: 'progress_pct',
        headerName: 'Progress',
        minWidth: 120,
        valueFormatter: ({ value }) =>
          typeof value === 'number' ? `${Math.round(value)}%` : 'N/A',
      },
      {
        field: 'active_stage',
        headerName: 'Stage',
        minWidth: 110,
        valueFormatter: ({ value }) => (value ? String(value) : 'N/A'),
      },
      {
        field: 'child_jobs_summary',
        headerName: 'Child Jobs',
        minWidth: 230,
        flex: 1.2,
        tooltipValueGetter: ({ data }) =>
          data
            ? `Started ${data.child_jobs_started}/${data.child_jobs_total}, succeeded ${data.child_jobs_succeeded}, failed ${data.child_jobs_failed}, running ${data.child_jobs_running}`
            : '',
      },
      {
        field: 'ui_message',
        headerName: 'Message',
        minWidth: 280,
        flex: 2,
        autoHeight: true,
        wrapText: true,
        cellRenderer: ({ value }: { value?: string | null }) => (
          <TextWithTooltip value={value} multiline />
        ),
      },
      {
        field: 'updated_at_label',
        headerName: 'Updated',
        minWidth: 190,
      },
    ],
    []
  );

  return (
    <Fragment>
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        PaperProps={{
          sx: {
            width: { xs: '100%', lg: 1180 },
            backgroundColor: themeColors.black,
            color: themeColors.white,
            borderLeft: `1px solid ${themeColors.grey3}`,
          },
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Box
            sx={{
              px: 3,
              py: 2.5,
              borderBottom: `1px solid ${themeColors.grey3}`,
            }}
          >
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              spacing={2}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Stock Ingestion Jobs
                </Typography>
                <Typography variant="body2" color={themeColors.textSecondary}>
                  Track recent stock add requests and their current pipeline
                  status.
                </Typography>
              </Box>

              <Stack direction="row" spacing={1.5} alignItems="center">
                <Typography variant="body2" color={themeColors.textSecondary}>
                  Auto-refresh
                </Typography>
                <Select
                  size="small"
                  value={pollingIntervalSec}
                  onChange={(event) =>
                    setPollingIntervalSec(
                      event.target.value as PollingIntervalOption
                    )
                  }
                  sx={{
                    minWidth: 96,
                    color: themeColors.white,
                    '.MuiOutlinedInput-notchedOutline': {
                      borderColor: themeColors.grey3,
                    },
                  }}
                >
                  {POLLING_INTERVAL_OPTIONS.map((value) => (
                    <MenuItem key={value} value={value}>
                      {value === 'off' ? 'Off' : `${value}s`}
                    </MenuItem>
                  ))}
                </Select>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => void refetch()}
                  disabled={isRefetching}
                  startIcon={
                    isRefetching ? (
                      <CircularProgress size={14} color="inherit" />
                    ) : (
                      <Icon path={mdiRefresh} size={0.8} />
                    )
                  }
                  sx={{
                    textTransform: 'none',
                    color: themeColors.white,
                    borderColor: themeColors.grey3,
                  }}
                >
                  Refresh
                </Button>
                <IconButton onClick={onClose} sx={{ color: themeColors.white }}>
                  <Icon path={mdiClose} size={1} />
                </IconButton>
              </Stack>
            </Stack>

            <Typography
              variant="caption"
              sx={{ display: 'block', mt: 1, color: themeColors.textSecondary }}
            >
              {dataUpdatedAt
                ? `Last updated ${formatDateTime(
                  new Date(dataUpdatedAt).toISOString()
                )}`
                : 'No data fetched yet'}
            </Typography>
          </Box>

          <Box sx={{ flex: 1, px: 3, py: 2 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                Failed to load ingestion jobs. Please try again.
              </Alert>
            )}

            {isLoading && jobs.length === 0 ? (
              <Box
                sx={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <CircularProgress />
              </Box>
            ) : (
              <CommonGrid<StockIngestionJobRow>
                rowData={rowData}
                columnDefs={columnDefs}
                getRowId={getRowId}
                defaultColDef={{
                  sortable: true,
                  resizable: true,
                }}
                animateRows
                suppressScrollOnNewData
                noRowsOverlayComponent={() => (
                  <Box sx={{ p: 3 }}>
                    <Typography
                      variant="body2"
                      color={themeColors.textSecondary}
                    >
                      No stock ingestion jobs found yet.
                    </Typography>
                  </Box>
                )}
                containerSx={{
                  height: '100%',
                  '& .ag-root-wrapper': {
                    border: `1px solid ${themeColors.grey3}`,
                    borderRadius: 2,
                    overflow: 'hidden',
                  },
                  '& .ag-header-cell:first-of-type .ag-header-cell-comp-wrapper':
                  {
                    paddingLeft: '12px',
                  },
                  '& .ag-cell:first-of-type': {
                    paddingLeft: '12px',
                  },
                  '& .ag-cell-wrapper': {
                    alignItems: 'center',
                  },
                  '& .ag-cell[col-id="ui_message"]': {
                    display: 'flex',
                    alignItems: 'flex-start',
                  },
                  '& .ag-cell[col-id="requested_tickers_label"] .ag-cell-wrapper':
                  {
                    alignItems: 'flex-start',
                  },
                }}
                themeParams={{
                  cellHorizontalPadding: 12,
                }}
                height="calc(100vh - 180px)"
              />
            )}
          </Box>
        </Box>
      </Drawer>
      <Snackbar
        open={coreSuccessSnackbarOpen}
        autoHideDuration={9000}
        onClose={(_, reason) => {
          if (reason === 'clickaway') return;
          setCoreSuccessSnackbarOpen(false);
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setCoreSuccessSnackbarOpen(false)}
          sx={{ maxWidth: 560, alignItems: 'center' }}
        >
          {coreSuccessSnackbarMessage}
        </Alert>
      </Snackbar>
    </Fragment>
  );
};

export default StockIngestionJobsPanel;

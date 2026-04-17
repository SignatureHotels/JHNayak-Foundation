import { useCallback, useMemo, useState, useEffect, useRef } from 'react';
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
  Select,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { ColDef, GetRowIdParams } from 'ag-grid-community';
import Icon from '@mdi/react';
import { mdiClose, mdiRefresh } from '@mdi/js';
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

const formatRequestedTickers = (tickers: string[]) => {
  if (!tickers || tickers.length === 0) {
    return 'N/A';
  }

  if (tickers.length <= 4) {
    return tickers.join(', ');
  }

  return `${tickers.slice(0, 4).join(', ')} +${tickers.length - 4} more`;
};

const formatChildJobsSummary = (job: StockIngestionJobProgress) =>
  `${job.child_jobs_succeeded}/${job.child_jobs_total} succeeded • ${job.child_jobs_running} running • ${job.child_jobs_failed} failed`;

const getStatusColor = (status?: string | null) => {
  const normalizedStatus = status?.toLowerCase() ?? '';

  if (['success', 'completed', 'complete'].includes(normalizedStatus)) {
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

const StatusCell = ({
  value,
}: {
  value?: string | null;
}) => {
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

const TickersTooltipContent = ({ tickers }: { tickers: string[] }) => (
  <Box
    sx={{
      maxWidth: 360,
      display: 'flex',
      flexWrap: 'wrap',
      gap: 0.75,
      py: 0.25,
    }}
  >
    {tickers.map((ticker) => (
      <Box
        key={ticker}
        component="span"
        sx={{
          px: 1,
          py: 0.5,
          borderRadius: '999px',
          backgroundColor: 'rgba(255,255,255,0.08)',
          fontSize: '0.75rem',
          lineHeight: 1.2,
        }}
      >
        {ticker}
      </Box>
    ))}
  </Box>
);

const TickersCell = ({ tickers, label }: { tickers: string[]; label: string }) => {
  if (!tickers.length) {
    return <TextWithTooltip value="N/A" />;
  }

  return (
    <Tooltip title={<TickersTooltipContent tickers={tickers} />} arrow>
      <Typography
        variant="body2"
        sx={{
          display: 'flex',
          alignItems: 'center',
          height: '100%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </Typography>
    </Tooltip>
  );
};

const StockIngestionJobsPanel = ({
  open,
  onClose,
  portfolios,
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
  } = useStockIngestionJobs(50, pollingIntervalMs, open);

  const queryClient = useQueryClient();
  const apiClient = useApiClient();
  const previousJobsObj = useRef<Record<number, string>>({});

  useEffect(() => {
    if (!jobs.length || !apiClient) return;

    let cacheFlushed = false;
    const currentJobsObj: Record<number, string> = {};

    jobs.forEach((job) => {
      currentJobsObj[job.request_id] = job.overall_status ?? 'Started';

      const previousStatus = previousJobsObj.current[job.request_id];
      const normalizedCurrentStatus = job.overall_status?.toLowerCase() || '';

      // If job transitioned to completed/success recently
      if (
        previousStatus &&
        previousStatus.toLowerCase() !== normalizedCurrentStatus &&
        ['success', 'completed', 'complete'].includes(normalizedCurrentStatus)
      ) {
        if (!cacheFlushed) {
          flushPortfolioCache(apiClient)
            .then(() => {
              // Invalidate the cache for instantaneous UI update!
              queryClient.invalidateQueries({ queryKey: ['portfolio'] });
              queryClient.invalidateQueries({ queryKey: ['user'] });
            })
            .catch((err) => console.error('Failed to flush cache', err));
          cacheFlushed = true;
        }
      }
    });

    previousJobsObj.current = currentJobsObj;
  }, [jobs, apiClient, queryClient]);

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
      jobs.map((job) => ({
        ...job,
        portfolio_name:
          (job.portfolio_id
            ? portfolioNameById.get(job.portfolio_id)
            : undefined) ?? `Portfolio #${job.portfolio_id ?? 'N/A'}`,
        requested_tickers_label: formatRequestedTickers(job.requested_tickers),
        child_jobs_summary: formatChildJobsSummary(job),
        updated_at_label: formatDateTime(job.updated_at),
      })),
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
        cellRenderer: ({
          data,
          value,
        }: {
          data?: StockIngestionJobRow;
          value?: unknown;
        }) => (
          <TickersCell
            tickers={data?.requested_tickers || []}
            label={typeof value === 'string' ? value : 'N/A'}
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
                Track recent stock add requests and their current pipeline status.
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
              ? `Last updated ${formatDateTime(new Date(dataUpdatedAt).toISOString())}`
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
                  <Typography variant="body2" color={themeColors.textSecondary}>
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
                '& .ag-header-cell:first-of-type .ag-header-cell-comp-wrapper': {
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
                '& .ag-cell[col-id="requested_tickers_label"]': {
                  overflow: 'visible',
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
  );
};

export default StockIngestionJobsPanel;

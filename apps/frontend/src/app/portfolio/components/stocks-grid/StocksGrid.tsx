import {
  useState,
  useRef,
  lazy,
  Suspense,
  useMemo,
  useEffect,
  useCallback,
} from 'react';
import {
  ColDef,
  ICellRendererParams,
  IDatasource,
  IGetRowsParams,
  type GridApi,
} from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import { useNavigate } from 'react-router';
import { themeColors } from '../../../../theme/palette';
import { CardLayout } from '../../../../components/card-layout';
import { formatCurrency, calculateIntradayChange } from '../../../../utils';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { CellRenderer } from './';
import EditableQuantityCell from './EditableQuantityCell';
import FilterStocks from './FilterStocks';
import { LoadingFallbackComponents } from '../../../../components';
import { CommonGrid } from '../../../../components/common-grid';
import {
  Box,
  Button,
  Typography,
  alpha,
  CircularProgress,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiCompareHorizontal, mdiPlus } from '@mdi/js';
import { useStocksGridStyles } from './StocksGrid.styles';
import AddStocks from '../add-stocks/AddStocks';
import DeleteStock from '../add-stocks/DeleteStock';
import NewPortfolioModal from '../newportfolio-modal/NewPortfolioModal';
import NoPortfolioModal from '../no-portfolio-modal/NoPortfolioModal';
import { useUpdatePortfolioStockAction } from '../../../../api-hooks/portfolio/useUpdatePortfolioStockAction';
// import { useDeleteSystemWideStock } from '../../../../api-hooks/portfolio/useDeleteSystemWideStock';
import { useGlobalWatchlist } from '../../../../api-hooks/portfolio/useGlobalWatchlist';
import { useAddStocksToPortfolio } from '../../../../api-hooks/portfolio/useAddStocksToPortfolio';
import { useProfile } from '../../../../api-hooks/auth/useAuth';
import {
  IngestionTriggerResponse,
  PortfolioStocksDetails,
} from '@ef-workspace/shared-utility';
import { AddedStockSummary } from '../add-stocks/ExistingStockNtification';
import { StockData, FilterOptions } from '../../utils/types';
import { useApiClient } from '../../../../providers/ApiClientProvider';
import { throttle } from 'lodash';
import {
  getPortfolioStocksDetails,
  getUserStocksDetails,
} from '../../../../api/portfolio/portfolio';
import {
  shouldPollIntradayForPortfolioGrid,
  INTRADAY_GRID_REFETCH_MS,
  INTRADAY_GRID_STALE_TIME_MS,
} from '../../utils/equityMarketSession';

interface StocksGridProps {
  viewMode: 'market' | 'portfolio';
  selectedCountry?: string;
  activePortfolioId?: number;
  data?: PortfolioStocksDetails[];
  title?: string;
  onIngestionTriggered?: (
    response: IngestionTriggerResponse,
    existingMetadata?: AddedStockSummary[]
  ) => void;
  /** Increment (e.g. after ingestion cache flush) to purge infinite cache and refetch from API. */
  gridRefreshToken?: number;
  isLoading?: boolean;
  fetchNextPage?: (...args: any[]) => any;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onFiltersChange?: (filters: FilterOptions) => void;
}

const portfolioStockUpdatedMs = (row: PortfolioStocksDetails): number => {
  const raw = row.last_updated;
  if (raw == null || raw === '') return 0;
  const t = new Date(String(raw)).getTime();
  return Number.isNaN(t) ? 0 : t;
};

/** Matches backend: priority desc, then portfolio_stocks.last_updated desc, then stock_id desc. */
const sortStocksByPriorityThenLastUpdatedThenStockId = (
  rows: PortfolioStocksDetails[]
): PortfolioStocksDetails[] => {
  return [...rows].sort((a, b) => {
    const priorityA = a.priority ?? 0;
    const priorityB = b.priority ?? 0;
    if (priorityA !== priorityB) {
      return priorityB - priorityA;
    }

    const ta = portfolioStockUpdatedMs(a);
    const tb = portfolioStockUpdatedMs(b);
    if (ta !== tb) {
      return tb - ta;
    }

    const stockIdA = a.stock_id ?? 0;
    const stockIdB = b.stock_id ?? 0;
    return stockIdB - stockIdA;
  });
};

/** Grid context passed to formatters (live last prices from FMP batch). */
type GridLastPriceContext = {
  gridLiveLastPriceByTicker?: Record<string, number>;
};

/**
 * Same unit price as the **Last** column: intraday live when present, else `last_price_local_curr` / `last_price_usd`.
 */
const getGridRowLastUnitPrice = (
  row: PortfolioStocksDetails,
  context?: GridLastPriceContext | null
): number | null => {
  const tickerKey = (row.ticker || row.canonical_ticker || '').trim();
  const live =
    tickerKey && context?.gridLiveLastPriceByTicker
      ? context.gridLiveLastPriceByTicker[tickerKey]
      : undefined;
  const fallback = row.last_price_local_curr ?? row.last_price_usd ?? null;
  const unit =
    live !== undefined && Number.isFinite(live) ? live : fallback;
  if (unit == null || !Number.isFinite(Number(unit))) return null;
  return Number(unit);
};

const CompareStocksModal = lazy(
  () => import('../compare-stocks/CompareStocksModal')
);

/** Safety cap if the grid reports an unusually large displayed range. */
const GRID_VIEWPORT_MAX_REALTIME_SYMBOLS = 20;
const VIEWPORT_REALTIME_THROTTLE_MS = 120;

// Company cell renderer component using API types directly
const CompanyCellRenderer = (
  params: ICellRendererParams<PortfolioStocksDetails>
) => {
  const navigate = useNavigate();
  const styles = useStocksGridStyles();

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row selection
    const ticker = params.data?.canonical_ticker || params.data?.ticker;
    if (ticker) {
      navigate(`/stock-analysis/insights?ticker=${encodeURIComponent(ticker)}`);
    }
  };

  return (
    <Typography
      variant="body1"
      sx={styles.companyLink}
      onClick={handleClick}
      component="span"
    >
      {params.value}
    </Typography>
  );
};

const getColumnDefs = (
  styles: ReturnType<typeof useStocksGridStyles>,
  CompanyCellRendererComponent: React.ComponentType<
    ICellRendererParams<PortfolioStocksDetails>
  >,
  viewMode: 'market' | 'portfolio',
  activeTab: 'country' | 'watchlist',
  isAdmin: boolean
): ColDef<PortfolioStocksDetails>[] => {
  const cols: ColDef<PortfolioStocksDetails>[] = [
    {
      field: 'canonical_ticker',
      headerName: 'Ticker',
      flex: 1,
      minWidth: 40,
      cellStyle: styles.tickerCell,
      headerStyle: styles.tickerHeader,
      // Fallback to ticker if canonical is missing
      valueGetter: (params) =>
        params.data?.canonical_ticker || params.data?.ticker || '',
    },
    {
      field: 'country_name_display',
      headerName: 'Country',
      flex: 1,
      minWidth: 100,
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
    },
    {
      field: 'company_name',
      headerName: 'Company',
      flex: 2,
      minWidth: 200,
      cellStyle: styles.companyCell,
      headerStyle: styles.companyHeader,
      cellRenderer: CompanyCellRendererComponent,
    },
    {
      field: 'quantity',
      headerName: 'Qty',
      flex: 1,
      minWidth: 40,
      cellStyle: styles.numericCell,
      headerStyle: styles.numericHeader,
      cellRenderer: EditableQuantityCell,
    },
    {
      field: 'last_price_usd',
      headerName: 'Last',
      flex: 1,
      minWidth: 60,
      cellStyle: styles.numericCell,
      headerStyle: styles.numericHeader,
      valueFormatter: (params) => {
        if (!params.data) return '';
        const row = params.data as PortfolioStocksDetails;
        const unit = getGridRowLastUnitPrice(
          row,
          params.context as GridLastPriceContext | undefined
        );
        if (unit == null) return '';
        return formatCurrency(unit, 2, row.local_currency || 'USD');
      },
    },
    {
      colId: 'position_value_local',
      headerName: 'Value',
      flex: 1,
      minWidth: 100,
      cellStyle: styles.numericCell,
      headerStyle: styles.numericHeader,
      valueGetter: (params) => {
        const row = params.data as PortfolioStocksDetails | undefined;
        if (!row) return null;
        const unit = getGridRowLastUnitPrice(
          row,
          params.context as GridLastPriceContext | undefined
        );
        if (unit == null) return null;
        return (Number(row.quantity) || 0) * unit;
      },
      valueFormatter: (params) => {
        if (!params.data) return '';
        const row = params.data as PortfolioStocksDetails;
        const unit = getGridRowLastUnitPrice(
          row,
          params.context as GridLastPriceContext | undefined
        );
        if (unit == null) return '';
        const qty = Number(row.quantity) || 0;
        return formatCurrency(qty * unit, 2, row.local_currency || 'USD');
      },
    },
    {
      field: 'day_price_change_pct',
      headerName: 'Day',
      flex: 1,
      minWidth: 90,
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="price" />
      ),
    },
    {
      field: 'volume_30d',
      headerName: 'Vol 30D',
      flex: 1,
      minWidth: 60,
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="volume" />
      ),
    },
    {
      field: 'sentiment_score',
      headerName: 'Sentiment',
      flex: 1,
      minWidth: 60,
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="sentiment" />
      ),
    },
    {
      field: 'flag_type',
      headerName: 'Flag',
      flex: 1,
      cellStyle: styles.flagCell,
      headerStyle: styles.flagHeader,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="flag" />
      ),
      minWidth: 150,
    },
    {
      field: 'priority',
      headerName: 'Priority',
      width: 100,
      minWidth: 100,
      maxWidth: 120,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="priority" viewMode={viewMode} />
      ),
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
    },
    {
      headerName: 'Action',
      flex: 1,
      minWidth: 100,
      sortable: false,
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="action" viewMode={viewMode} />
      ),
    },
  ];

  return cols;
};

const StocksGrid = ({
  viewMode,
  selectedCountry,
  activePortfolioId,
  data: propData,
  title,
  onIngestionTriggered,
  gridRefreshToken = 0,
  onFiltersChange,
}: StocksGridProps) => {
  const styles = useStocksGridStyles();
  const { data: profile } = useProfile();

  // State Declarations
  const apiClient = useApiClient();
  const [filters, setFilters] = useState<FilterOptions>({
    sectors: [],
    sentiments: [],
    marketCaps: [],
  });
  const [scopeAvailableSectors, setScopeAvailableSectors] = useState<string[]>([]);
  const filtersKey = useMemo(
    () =>
      JSON.stringify({
        s: filters.sectors,
        n: filters.sentiments,
        m: filters.marketCaps,
      }),
    [filters]
  );
  const [activeTab, setActiveTab] = useState<'country' | 'watchlist'>(
    'country'
  );
  const filterScopeKey = `${viewMode}|${activePortfolioId ?? ''}|${
    selectedCountry ?? ''
  }|${activeTab}`;
  const prevFilterScopeKeyRef = useRef(filterScopeKey);

  useEffect(() => {
    if (prevFilterScopeKeyRef.current === filterScopeKey) return;
    prevFilterScopeKeyRef.current = filterScopeKey;
    setFilters({
      sectors: [],
      sentiments: [],
      marketCaps: [],
    });
  }, [filterScopeKey]);

  const extractSectorsFromRows = useCallback((rows: PortfolioStocksDetails[]) => {
    const sectors = new Set<string>();
    for (const row of rows) {
      const sector = (row?.sector || '').trim();
      if (sector) sectors.add(sector);
    }
    return Array.from(sectors).sort((a, b) => a.localeCompare(b));
  }, []);

  /** Watchlist tab is commented out in the UI; avoid leaving the grid on watchlist-only data. */
  useEffect(() => {
    if (activeTab === 'watchlist') {
      setActiveTab('country');
    }
  }, [activeTab]);
  useEffect(() => {
    onFiltersChange?.(filters);
  }, [filters, onFiltersChange]);
  const [addStocksModalOpen, setAddStocksModalOpen] = useState(false);
  const [deleteStockModalOpen, setDeleteStockModalOpen] = useState(false);
  const [stockToDelete, setStockToDelete] = useState<
    (PortfolioStocksDetails & { isGlobal?: boolean }) | null
  >(null);
  const [selectedRowsCount, setSelectedRowsCount] = useState(0);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [selectedStocks, setSelectedStocks] = useState<
    PortfolioStocksDetails[]
  >([]);
  const [noPortfolioModalOpen, setNoPortfolioModalOpen] = useState(false);
  const [newPortfolioModalOpen, setNewPortfolioModalOpen] = useState(false);

  const { mutate: updateAction, isPending: isUpdatingAction } =
    useUpdatePortfolioStockAction();
  // const { mutate: deleteSystemWideStock, isPending: isDeletingStock } = useDeleteSystemWideStock();
  const {
    mutate: addStocksToPortfolioMutation,
    isPending: isAddStocksPending,
  } = useAddStocksToPortfolio();

  const isAdmin = profile?.role?.trim().toLowerCase() === 'admin';

  /** Tickers currently visible in the grid (+ small buffer) for batched FMP day-change. */
  const [fmpViewportTickers, setFmpViewportTickers] = useState<string[]>([]);
  const viewportRafRef = useRef<number | null>(null);

  /** Server + cache block size for infinite scroll (larger ⇒ fewer HTTP calls while scrolling). */
  const INFINITE_BLOCK_SIZE = 50;
  /** In infinite mode: hide placeholder rows until the first block is applied to the grid. */
  const [isAwaitingFirstRows, setIsAwaitingFirstRows] = useState(
    () => !propData
  );
  /** Portfolio mode: first page loaded with zero rows (e.g. assigned markets exclude all holdings). */
  const [portfolioMarketEmpty, setPortfolioMarketEmpty] = useState(false);
  const [activeSort, setActiveSort] = useState<{
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }>({});
  /** Bumped to force a new infinite datasource instance so AG Grid refetches (e.g. after priority sort change). */
  const [infiniteDsEpoch, setInfiniteDsEpoch] = useState(0);

  type BlockCacheEntry = {
    rows: PortfolioStocksDetails[];
    total: number;
    hasNextPage: boolean;
  };
  /** Per-scope in-memory block caches so revisiting a portfolio/country is instant. */
  const blockCacheByScopeRef = useRef(
    new Map<string, Map<number, BlockCacheEntry>>()
  );
  const prefetchInFlightRef = useRef(new Set<string>());
  /** Latest portfolio/country/tab; used to discard stale async prefetches after navigation. */
  const dataGridScopeRef = useRef('');
  const prevDataGridScopeRef = useRef('');
  /** Incremented on cache clear so in-flight prefetches do not write after purge. */
  const blockCacheEpochRef = useRef(0);

  const getScopeCache = useCallback((scopeKey: string) => {
    const existing = blockCacheByScopeRef.current.get(scopeKey);
    if (existing) return existing;
    const created = new Map<number, BlockCacheEntry>();
    blockCacheByScopeRef.current.set(scopeKey, created);
    return created;
  }, []);

  const clearBlockCache = useCallback((scopeKey?: string) => {
    const targetScope = scopeKey ?? dataGridScopeRef.current;
    blockCacheEpochRef.current += 1;
    blockCacheByScopeRef.current.set(targetScope, new Map());
    for (const key of Array.from(prefetchInFlightRef.current)) {
      if (key.startsWith(`${targetScope}|`)) {
        prefetchInFlightRef.current.delete(key);
      }
    }
    setFmpViewportTickers([]);
  }, []);

  /** Assigned after `refreshGridData` is defined; used by handlers declared above it. */
  const refreshGridDataRef = useRef<() => void>(() => undefined);

  dataGridScopeRef.current = `${viewMode}|${activePortfolioId ?? ''}|${
    selectedCountry ?? ''
  }|${activeTab}|${activeSort.sortBy || 'default'}|${
    activeSort.sortOrder || 'desc'
  }|${filtersKey}`;

  useEffect(() => {
    if (propData) {
      setScopeAvailableSectors(extractSectorsFromRows(propData));
      return;
    }
    // Keep sector options stable while a sector/sentiment filter is active.
    // Otherwise options collapse to only the currently selected sector.
    if (filters.sectors.length > 0 || filters.sentiments.length > 0) {
      return;
    }
    const scopeCache = getScopeCache(dataGridScopeRef.current);
    const allRows = Array.from(scopeCache.values()).flatMap((entry) => entry.rows);
    const nextSectors = extractSectorsFromRows(allRows);
    setScopeAvailableSectors(nextSectors);
  }, [
    propData,
    getScopeCache,
    extractSectorsFromRows,
    viewMode,
    activePortfolioId,
    selectedCountry,
    activeTab,
    activeSort.sortBy,
    activeSort.sortOrder,
    filtersKey,
    filters.sectors.length,
    filters.sentiments.length,
  ]);

  useEffect(() => {
    // Prevent sector options from leaking across market/portfolio switches.
    if (propData) return;
    const scopeCache = getScopeCache(dataGridScopeRef.current);
    const allRows = Array.from(scopeCache.values()).flatMap((entry) => entry.rows);
    setScopeAvailableSectors(extractSectorsFromRows(allRows));
  }, [
    propData,
    viewMode,
    activePortfolioId,
    selectedCountry,
    activeTab,
    getScopeCache,
    extractSectorsFromRows,
  ]);

  const scrollGridToTop = useCallback(() => {
    requestAnimationFrame(() => {
      const api = gridRef.current?.api;
      if (!api) return;
      try {
        api.ensureIndexVisible(0, 'top');
      } catch {
        /* empty grid */
      }
    });
  }, []);

  const columnDefs = useMemo(
    () =>
      getColumnDefs(styles, CompanyCellRenderer, viewMode, activeTab, isAdmin),
    [styles, viewMode, activeTab, isAdmin]
  );

  // Fetch Global Watchlist for Market mode
  const { data: globalWatchlistData = [] } = useGlobalWatchlist(
    profile?.user_id || 0,
    selectedCountry,
    {
      enabled: viewMode === 'market' && activeTab === 'watchlist',
    }
  );

  // Helper function to convert sentiment_score to sentiment category
  const getSentimentCategory = (
    sentimentScore?: number | null,
    sentimentLabel?: string | null
  ): 'Bullish' | 'Neutral' | 'Bearish' => {
    // First try to use sentiment_label if available
    if (sentimentLabel) {
      const lower = sentimentLabel.toLowerCase();
      if (lower.includes('bullish') || lower.includes('positive')) {
        return 'Bullish';
      }
      if (lower.includes('bearish') || lower.includes('negative')) {
        return 'Bearish';
      }
    }

    // Fall back to sentiment_score
    if (sentimentScore === null || sentimentScore === undefined) {
      return 'Neutral';
    }

    if (sentimentScore > 0.1) {
      return 'Bullish';
    } else if (sentimentScore < -0.1) {
      return 'Bearish';
    }
    return 'Neutral';
  };

  // Client-side data mode support (used only when rowData is provided via props).
  const baseStocksData = useMemo<PortfolioStocksDetails[]>(() => {
    const data = propData ?? [];
    return sortStocksByPriorityThenLastUpdatedThenStockId(data);
  }, [propData]);

  // Apply filters for client-side mode only.
  const stocksData = useMemo<PortfolioStocksDetails[]>(() => {
    if (!baseStocksData || baseStocksData.length === 0) {
      return [];
    }

    // Apply tab filtering
    let tabFilteredData = baseStocksData;
    if (activeTab === 'watchlist') {
      // If we are in market mode, we use globalWatchlistData (fetched from backend which now filters by 'Active')
      // However, we still filter here for consistency and for cases where data might stay in cache
      if (viewMode === 'market') {
        tabFilteredData = globalWatchlistData.filter(
          (stock) => stock.action === 'Active'
        );
      } else {
        tabFilteredData = baseStocksData.filter(
          (stock) => stock.action === 'Active'
        );
      }
    }

    // If no filters are selected, use the tab-filtered data
    const hasActiveFilters =
      filters.sectors.length > 0 ||
      filters.sentiments.length > 0 ||
      filters.marketCaps.length > 0;

    const filteredData = !hasActiveFilters
      ? tabFilteredData
      : tabFilteredData.filter((stock) => {
          // Filter by sector
          if (filters.sectors.length > 0) {
            const stockSector = stock.sector;
            if (!stockSector || !filters.sectors.includes(stockSector)) {
              return false;
            }
          }

          // Filter by sentiment
          if (filters.sentiments.length > 0) {
            const sentimentCategory = getSentimentCategory(
              stock.sentiment_score,
              stock.sentiment_label || undefined
            );
            if (!filters.sentiments.includes(sentimentCategory)) {
              return false;
            }
          }

          return true;
        });

    return sortStocksByPriorityThenLastUpdatedThenStockId(filteredData);
  }, [baseStocksData, filters, activeTab, viewMode, globalWatchlistData]);

  const gridRef = useRef<AgGridReact<PortfolioStocksDetails>>(null);

  useEffect(() => {
    if (propData) {
      setIsAwaitingFirstRows(false);
    }
  }, [propData]);

  useEffect(() => {
    if (propData) return;
    setIsAwaitingFirstRows(true);
    setPortfolioMarketEmpty(false);
  }, [
    propData,
    viewMode,
    activePortfolioId,
    selectedCountry,
    activeTab,
    filtersKey,
    gridRefreshToken,
    infiniteDsEpoch,
  ]);

  const [sessionClock, setSessionClock] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setSessionClock((n) => n + 1), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const pollIntraday = useMemo(() => {
    void sessionClock;
    return shouldPollIntradayForPortfolioGrid(selectedCountry, viewMode);
  }, [selectedCountry, viewMode, sessionClock]);

  const readViewportTickers = useCallback(
    (api: GridApi<PortfolioStocksDetails>) => {
      const first = api.getFirstDisplayedRowIndex();
      const last = api.getLastDisplayedRowIndex();
      if (first == null || last == null) return;
      const BUFFER = 3;
      const from = Math.max(0, first - BUFFER);
      const to = last + BUFFER;
      const tickers = new Set<string>();
      for (let i = from; i <= to; i++) {
        if (tickers.size >= GRID_VIEWPORT_MAX_REALTIME_SYMBOLS) break;
        const node = api.getDisplayedRowAtIndex(i);
        const row = node?.data;
        // FMP/realtime keys align with `ingest_db.stocks.ticker` (listing), not always `canonical_ticker`
        const t = (row?.ticker || row?.canonical_ticker || '').trim();
        if (t) tickers.add(t);
      }
      const next = Array.from(tickers).sort();
      setFmpViewportTickers((prev) => {
        if (
          next.length === prev.length &&
          next.every((v, i) => v === prev[i])
        ) {
          return prev;
        }
        return next;
      });
    },
    []
  );

  const throttledReadViewport = useMemo(
    () =>
      throttle(
        (api: GridApi<PortfolioStocksDetails>) => readViewportTickers(api),
        VIEWPORT_REALTIME_THROTTLE_MS,
        { leading: true, trailing: true }
      ),
    [readViewportTickers]
  );

  useEffect(
    () => () => {
      throttledReadViewport.cancel();
    },
    [throttledReadViewport]
  );

  const scheduleViewportRead = useCallback(() => {
    if (viewportRafRef.current != null) {
      window.cancelAnimationFrame(viewportRafRef.current);
    }
    viewportRafRef.current = window.requestAnimationFrame(() => {
      viewportRafRef.current = null;
      const api = gridRef.current?.api;
      if (!api) return;
      throttledReadViewport(api);
    });
  }, [throttledReadViewport]);

  const fmpSymbols = useMemo(() => {
    if (fmpViewportTickers.length === 0) return [];
    if (propData) {
      const allowed = new Set(
        stocksData
          .map((r) => (r.ticker || r.canonical_ticker || '').trim())
          .filter(Boolean)
      );
      return fmpViewportTickers.filter((t) => allowed.has(t));
    }
    return fmpViewportTickers;
  }, [propData, stocksData, fmpViewportTickers]);

  const { data: realtimeBySymbol = {} } = useRealtimePrices(
    fmpSymbols,
    fmpSymbols.length > 0,
    {
      refetchInterval: pollIntraday ? INTRADAY_GRID_REFETCH_MS : false,
      refetchIntervalInBackground: false,
      staleTime: pollIntraday ? INTRADAY_GRID_STALE_TIME_MS : 90_000,
    }
  );

  const { data: eodBySymbol = {} } = useHistoricalPriceEod(
    fmpSymbols,
    7,
    fmpSymbols.length > 0,
    { staleTime: pollIntraday ? 15 * 60_000 : 60 * 60_000 }
  );

  const gridLiveDayPctByTicker = useMemo(() => {
    const out: Record<string, number> = {};
    if (fmpSymbols.length === 0) return out;
    for (const sym of fmpSymbols) {
      const intraday = realtimeBySymbol[sym];
      const { percentChange, status } = calculateIntradayChange(
        intraday,
        eodBySymbol[sym]
      );
      if (status === 'ok') {
        out[sym] = percentChange;
      }
    }
    return out;
  }, [fmpSymbols, realtimeBySymbol, eodBySymbol, pollIntraday]);

  const gridLiveLastPriceByTicker = useMemo(() => {
    const out: Record<string, number> = {};
    if (fmpSymbols.length === 0) return out;

    for (const sym of fmpSymbols) {
      const intraday = realtimeBySymbol[sym] as
        | Array<{ date?: string; close?: number | string }>
        | undefined;
      if (!intraday || intraday.length === 0) continue;

      let bestTime = -Infinity;
      let bestClose: number | undefined;
      for (const bar of intraday) {
        const t = bar?.date ? new Date(bar.date).getTime() : NaN;
        const closeRaw = bar?.close;
        const close =
          typeof closeRaw === 'string' ? Number(closeRaw) : closeRaw;
        if (!Number.isFinite(t) || !Number.isFinite(close)) continue;
        if (t >= bestTime) {
          bestTime = t;
          bestClose = close;
        }
      }

      if (bestClose !== undefined) {
        out[sym] = bestClose;
      }
    }

    return out;
  }, [fmpSymbols, realtimeBySymbol]);

  const availableSectors = useMemo(() => {
    if (propData) return extractSectorsFromRows(baseStocksData);
    return scopeAvailableSectors;
  }, [propData, baseStocksData, scopeAvailableSectors, extractSectorsFromRows]);

  useEffect(() => {
    const api = gridRef.current?.api;
    if (!api) return;
    try {
      api.refreshCells({ columns: ['day_price_change_pct'], force: true });
    } catch {
      /* grid not ready */
    }
  }, [gridLiveDayPctByTicker]);

  const onSelectionChanged = () => {
    const selectedRows = gridRef.current?.api?.getSelectedRows() || [];
    setSelectedRowsCount(selectedRows.length);
  };

  const handleCompare = () => {
    const selectedRows = gridRef.current?.api?.getSelectedRows() || [];
    if (selectedRows.length < 2) {
      return;
    }
    setSelectedStocks(selectedRows);
    setCompareModalOpen(true);
  };

  const handleCloseModal = () => {
    setCompareModalOpen(false);
    setSelectedStocks([]);
  };

  const handleAddStocks = (
    stocks: string[],
    portfolioId: number,
    name: string,
    catalog_ids?: string[],
    canonical_tickers?: string[],
    metadata?: AddedStockSummary[]
  ) => {
    addStocksToPortfolioMutation(
      { id: portfolioId, tickers: stocks, catalog_ids, canonical_tickers },
      {
        onSuccess: (response: any) => {
          setAddStocksModalOpen(false);
          // Refresh the grid so the newly added stock appears immediately
          // (Ag-Grid Infinite Row Model bypasses React Query cache so we must force a refresh)
          refreshGridDataRef.current();
          if (onIngestionTriggered) {
            onIngestionTriggered(response, metadata);
          }
        },
      }
    );
  };

  const handleUpdateStockAction = (
    portfolioId: number,
    stockId: number,
    action: string,
    isGlobal?: boolean,
    stock?: PortfolioStocksDetails
  ) => {
    updateAction({
      portfolioId,
      stockId,
      request: { action: action as any },
      isGlobal,
      stock,
    });
  };

  const handleDeleteStock = (
    stock: PortfolioStocksDetails,
    isGlobal?: boolean
  ) => {
    setStockToDelete({ ...stock, isGlobal });
    setDeleteStockModalOpen(true);
  };

  const confirmDeleteStock = () => {
    if (stockToDelete && stockToDelete.stock_id) {
      updateAction(
        {
          portfolioId: stockToDelete.portfolio_id || 0,
          stockId: stockToDelete.stock_id,
          request: { action: 'Delete' as any },
          isSystemWide: true,
        },
        {
          onSuccess: () => {
            setDeleteStockModalOpen(false);
            refreshGridDataRef.current();
          },
        }
      );
    }
  };

  // Implementation of infinite row model datasource
  const dataSource = useMemo(() => {
    const loadBlock = async (
      offset: number
    ): Promise<{
      rows: PortfolioStocksDetails[];
      total: number;
      hasNextPage: boolean;
    } | null> => {
      if (viewMode === 'portfolio' && !activePortfolioId) {
        return null;
      }
      if (viewMode === 'market' && !selectedCountry) {
        return null;
      }
      const scopeAtFetch = dataGridScopeRef.current;
      let result;
      if (viewMode === 'portfolio') {
        result = await getPortfolioStocksDetails(
          apiClient,
          activePortfolioId || 0,
          profile?.user_id,
          INFINITE_BLOCK_SIZE,
          offset,
          activeTab === 'watchlist' ? 'Active' : undefined,
          false,
          activeSort.sortBy,
          activeSort.sortOrder,
          filters.sectors,
          filters.sentiments
        );
      } else {
        result = await getUserStocksDetails(
          apiClient,
          selectedCountry,
          profile?.user_id,
          INFINITE_BLOCK_SIZE,
          offset,
          activeTab === 'watchlist' ? 'Active' : undefined,
          false,
          activeSort.sortBy,
          activeSort.sortOrder,
          filters.sectors,
          filters.sentiments
        );
      }
      if (dataGridScopeRef.current !== scopeAtFetch) {
        return null;
      }
      if (!result?.data) {
        return null;
      }
      const rows = result.data;
      const total = result.total || 0;
      const hasNext =
        typeof result.hasNextPage === 'boolean'
          ? result.hasNextPage
          : offset + INFINITE_BLOCK_SIZE < total;
      return { rows, total, hasNextPage: hasNext };
    };

    return {
      getRows: async (params: any) => {
        try {
          const { startRow } = params;

          const markFirstPageSettled = (firstPageRowCount: number) => {
            if (startRow === 0) {
              setIsAwaitingFirstRows(false);
              if (viewMode === 'portfolio' && activePortfolioId) {
                setPortfolioMarketEmpty(firstPageRowCount === 0);
              } else {
                setPortfolioMarketEmpty(false);
              }
            }
          };

          // Determine which API to call based on view mode
          if (propData) {
            const sortedPropData =
              sortStocksByPriorityThenLastUpdatedThenStockId(propData);
            const rows = sortedPropData.slice(startRow, params.endRow);
            params.successCallback(rows, propData.length);
            markFirstPageSettled(rows.length);
            queueMicrotask(() => scheduleViewportRead());
            return;
          }

          const offset = params.startRow;

          // During rapid portfolio/country switches, avoid sending invalid requests.
          if (viewMode === 'portfolio' && !activePortfolioId) {
            params.successCallback([], 0);
            markFirstPageSettled(0);
            return;
          }
          if (viewMode === 'market' && !selectedCountry) {
            params.successCallback([], 0);
            markFirstPageSettled(0);
            return;
          }

          const scopeAtRow = dataGridScopeRef.current;
          const scopeCache = getScopeCache(scopeAtRow);
          const cached = scopeCache.get(offset);
          if (cached) {
            if (filters.sectors.length === 0 && filters.sentiments.length === 0) {
              setScopeAvailableSectors((prev) => {
                const merged = new Set(prev);
                for (const row of cached.rows) {
                  const sector = (row?.sector || '').trim();
                  if (sector) merged.add(sector);
                }
                return Array.from(merged).sort((a, b) => a.localeCompare(b));
              });
            }
            params.successCallback(
              cached.rows,
              cached.hasNextPage ? -1 : cached.total
            );
            markFirstPageSettled(cached.rows.length);
            queueMicrotask(() => scheduleViewportRead());
            if (gridRef.current?.api) {
              gridRef.current.api.hideOverlay();
            }
            return;
          }

          if (startRow === 0 && gridRef.current?.api) {
            gridRef.current.api.showLoadingOverlay();
          }

          const block = await loadBlock(offset);

          if (block) {
            if (filters.sectors.length === 0 && filters.sentiments.length === 0) {
              setScopeAvailableSectors((prev) => {
                const merged = new Set(prev);
                for (const row of block.rows) {
                  const sector = (row?.sector || '').trim();
                  if (sector) merged.add(sector);
                }
                return Array.from(merged).sort((a, b) => a.localeCompare(b));
              });
            }
            scopeCache.set(offset, {
              rows: block.rows,
              total: block.total,
              hasNextPage: block.hasNextPage,
            });
            params.successCallback(
              block.rows,
              block.hasNextPage ? -1 : block.total
            );
            markFirstPageSettled(block.rows.length);
            queueMicrotask(() => scheduleViewportRead());
            if (gridRef.current?.api) {
              gridRef.current.api.hideOverlay();
            }

            const schedulePrefetchFrom = (fromOffset: number) => {
              const prefetchKey = `${scopeAtRow}|${fromOffset}`;
              if (
                !block.hasNextPage ||
                fromOffset >= block.total ||
                scopeCache.has(fromOffset) ||
                prefetchInFlightRef.current.has(prefetchKey)
              ) {
                return;
              }
              const prefetchEpoch = blockCacheEpochRef.current;
              prefetchInFlightRef.current.add(prefetchKey);
              void (async () => {
                try {
                  // Prefetch only one adjacent block to keep navigation smooth
                  // without flooding API calls on market switches.
                  const nextBlock = await loadBlock(fromOffset);
                  if (
                    !nextBlock ||
                    dataGridScopeRef.current !== scopeAtRow ||
                    prefetchEpoch !== blockCacheEpochRef.current
                  ) {
                    return;
                  }
                  scopeCache.set(fromOffset, {
                    rows: nextBlock.rows,
                    total: nextBlock.total,
                    hasNextPage: nextBlock.hasNextPage,
                  });
                } finally {
                  prefetchInFlightRef.current.delete(prefetchKey);
                }
              })();
            };

            schedulePrefetchFrom(offset + INFINITE_BLOCK_SIZE);
          } else {
            markFirstPageSettled(0);
            if (gridRef.current?.api) {
              gridRef.current.api.hideOverlay();
            }
            params.failCallback();
          }
        } catch (e) {
          console.error('Grid data fetch failed:', e);
          if (params.startRow === 0) {
            setIsAwaitingFirstRows(false);
            setPortfolioMarketEmpty(false);
          }
          if (gridRef.current?.api) {
            gridRef.current.api.hideOverlay();
          }
          params.failCallback();
        }
      },
    };
  }, [
    propData,
    viewMode,
    profile?.user_id,
    selectedCountry,
    activePortfolioId,
    apiClient,
    activeTab,
    scheduleViewportRead,
    activeSort.sortBy,
    activeSort.sortOrder,
    filters.sectors,
    filters.sentiments,
    filtersKey,
  ]);

  const gridInfiniteDatasource = useMemo(() => {
    void infiniteDsEpoch;
    return {
      getRows: (params: IGetRowsParams) => dataSource.getRows(params),
    } as IDatasource;
  }, [dataSource, infiniteDsEpoch]);

  /** Full reload of infinite rows (new sort order from API). New datasource identity + purge. */
  const refreshGridData = useCallback((preserveScopeCache = false) => {
    if (!preserveScopeCache) {
      clearBlockCache();
    }
    if (propData) {
      scrollGridToTop();
      return;
    }
    const api = gridRef.current?.api;
    if (api) {
      api.purgeInfiniteCache();
    }
    setInfiniteDsEpoch((n) => n + 1);
    scrollGridToTop();
  }, [clearBlockCache, propData, scrollGridToTop]);

  refreshGridDataRef.current = refreshGridData;

  // Trigger loading overlay immediately when market or portfolio changes to prevent blank screen
  useEffect(() => {
    if (gridRef.current?.api && !propData) {
      gridRef.current.api.showLoadingOverlay();
    }
  }, [selectedCountry, activePortfolioId, viewMode, propData]);

  // Reset infinite grid when filters, tab or data source changes
  useEffect(() => {
    if (propData) return;
    const currentScope = dataGridScopeRef.current;
    const previousScope = prevDataGridScopeRef.current;
    const scopeChanged = previousScope !== '' && previousScope !== currentScope;
    refreshGridData(scopeChanged);
    prevDataGridScopeRef.current = currentScope;
  }, [
    selectedCountry,
    activePortfolioId,
    viewMode,
    filters,
    activeTab,
    activeSort.sortBy,
    activeSort.sortOrder,
    propData,
    refreshGridData,
  ]);

  const handleSortChanged = useCallback(() => {
    const api = gridRef.current?.api;
    if (!api) return;
    const sortedCols = api
      .getColumnState()
      .filter((col) => col.sort === 'asc' || col.sort === 'desc')
      .sort((a, b) => (a.sortIndex ?? 0) - (b.sortIndex ?? 0));
    const primarySort = sortedCols[0];
    const nextSort = {
      sortBy: primarySort?.colId as string | undefined,
      sortOrder: primarySort?.sort as 'asc' | 'desc' | undefined,
    };
    setActiveSort((prev) => {
      if (
        prev.sortBy === nextSort.sortBy &&
        prev.sortOrder === nextSort.sortOrder
      ) {
        return prev;
      }
      return nextSort;
    });
  }, []);

  /** Infinite row model keeps its own block cache; React Query invalidation alone does not refetch the grid. */
  useEffect(() => {
    if (propData) return;
    if (!gridRefreshToken) return;
    refreshGridData();
  }, [gridRefreshToken, propData, refreshGridData]);

  return (
    <CardLayout variant="grey" sx={styles.cardLayout}>
      <Box
        sx={{
          ...styles.headerContainer,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Box sx={{ display: 'flex', gap: 3 }}>
          <Typography
            variant="h6"
            sx={{
              cursor: 'pointer',
              color:
                activeTab === 'country'
                  ? themeColors.lightBlue
                  : themeColors.textSecondary,
              position: 'relative',
              '&::after':
                activeTab === 'country'
                  ? {
                      content: '""',
                      position: 'absolute',
                      bottom: -8,
                      left: 0,
                      width: '100%',
                      height: 2,
                      backgroundColor: themeColors.lightBlue,
                    }
                  : {},
            }}
            onClick={() => setActiveTab('country')}
          >
            {title || 'Stocks'}
          </Typography>
          {/* Watchlist Stocks tab — temporarily disabled
          <Typography
            variant="h6"
            sx={{
              cursor: 'pointer',
              color:
                activeTab === 'watchlist'
                  ? themeColors.lightBlue
                  : themeColors.textSecondary,
              position: 'relative',
              '&::after':
                activeTab === 'watchlist'
                  ? {
                      content: '""',
                      position: 'absolute',
                      bottom: -8,
                      left: 0,
                      width: '100%',
                      height: 2,
                      backgroundColor: themeColors.lightBlue,
                    }
                  : {},
            }}
            onClick={() => setActiveTab('watchlist')}
          >
            Watchlist Stocks
          </Typography>
          */}
        </Box>
        <Box sx={styles.headerActions}>
          <Button
            startIcon={<Icon path={mdiPlus} size={1} />}
            variant="contained"
            color="primary"
            size="small"
            onClick={() => setAddStocksModalOpen(true)}
            sx={{ textTransform: 'none' }}
          >
            Add Stocks
          </Button>
          <FilterStocks
            onFilterChange={setFilters}
            availableSectors={availableSectors}
            scopeKey={filterScopeKey}
          />
          <Button
            startIcon={
              <Icon
                path={mdiCompareHorizontal}
                size={1}
                color={themeColors.textSecondary}
              />
            }
            sx={styles.compareButton}
            variant="contained"
            color="fairButton"
            size="small"
            onClick={handleCompare}
            disabled={selectedRowsCount < 2}
          >
            Compare Stocks
          </Button>
        </Box>
      </Box>
      <Box sx={{ position: 'relative', width: '100%' }}>
        {!propData && isAwaitingFirstRows && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: (theme) => alpha(theme.palette.background.default, 0.92),
              pointerEvents: 'none',
            }}
          >
            <CircularProgress size={40} />
          </Box>
        )}
        {!propData &&
          !isAwaitingFirstRows &&
          viewMode === 'portfolio' &&
          portfolioMarketEmpty && (
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                zIndex: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: (theme) => alpha(theme.palette.background.default, 0.92),
                pointerEvents: 'none',
                px: 3,
              }}
            >
              <Typography
                variant="body2"
                color="textSecondary"
                sx={{ textAlign: 'center', maxWidth: 420 }}
              >
                There are no stocks in this portfolio for your assigned markets.
              </Typography>
            </Box>
          )}
        <CommonGrid
          ref={gridRef}
          rowModelType={propData ? 'clientSide' : 'infinite'}
          pagination={false}
          cacheBlockSize={INFINITE_BLOCK_SIZE}
          maxConcurrentDatasourceRequests={3}
          rowData={propData ? stocksData : undefined}
          datasource={propData ? undefined : gridInfiniteDatasource}
          columnDefs={columnDefs}
          defaultColDef={{ sortable: true }}
          getRowClass={(params) => {
            const p = params.data?.priority;
            if (p === 1) return 'priority-low';
            if (p === 2) return 'priority-medium';
            if (p === 3) return 'priority-high';
            return undefined;
          }}
          gridContainerStyle={styles.gridContainerStyle}
          customStyles={styles.agGridCustomStyles}
          rowSelection={{
            mode: 'multiRow',
            enableClickSelection: false,
            checkboxes: true,
            headerCheckbox: true,
          }}
          onSelectionChanged={onSelectionChanged}
          onSortChanged={handleSortChanged}
          onViewportChanged={() => scheduleViewportRead()}
          onFirstDataRendered={() => scheduleViewportRead()}
          onModelUpdated={() => scheduleViewportRead()}
          context={{
            onUpdateAction: handleUpdateStockAction,
            onDeleteStock: handleDeleteStock,
            onNoPortfolio: () => setNoPortfolioModalOpen(true),
            isAdmin: isAdmin,
            activePortfolioId,
            refreshGrid: refreshGridData,
            gridLiveDayPctByTicker,
            gridLiveLastPriceByTicker,
          }}
        />
      </Box>
      {compareModalOpen && selectedStocks.length > 0 && (
        <Suspense fallback={<LoadingFallbackComponents />}>
          <CompareStocksModal
            open={compareModalOpen}
            onClose={handleCloseModal}
            selectedStocks={selectedStocks.map(
              (stock): StockData => ({
                ticker: stock.canonical_ticker || stock.ticker || '',
                company: stock.company_name || '',
                quantity: stock.quantity || 0,
                lastPrice: (() => {
                  const u = getGridRowLastUnitPrice(stock, {
                    gridLiveLastPriceByTicker,
                  });
                  return u ?? stock.last_price_usd ?? 0;
                })(),
                value: (() => {
                  const u = getGridRowLastUnitPrice(stock, {
                    gridLiveLastPriceByTicker,
                  });
                  if (u == null) return stock.value_usd || 0;
                  return (Number(stock.quantity) || 0) * u;
                })(),
                dailyChange: (() => {
                  const tk = (
                    stock.ticker ||
                    stock.canonical_ticker ||
                    ''
                  ).trim();
                  const live =
                    tk && gridLiveDayPctByTicker[tk] !== undefined
                      ? gridLiveDayPctByTicker[tk]
                      : undefined;
                  return live ?? stock.day_price_change_pct ?? 0;
                })(),
                volume_30d: 'Low' as const, // Volume level not needed for comparison
                sentiment: stock.sentiment_score || 0,
                flag: stock.flag_type || '',
              })
            )}
          />
        </Suspense>
      )}
      {addStocksModalOpen && (
        <AddStocks
          open={addStocksModalOpen}
          onClose={() => setAddStocksModalOpen(false)}
          isSubmitting={isAddStocksPending}
          onAdd={handleAddStocks}
          onIngestionTriggered={onIngestionTriggered}
        />
      )}
      <DeleteStock
        open={deleteStockModalOpen}
        onClose={() => setDeleteStockModalOpen(false)}
        onDelete={confirmDeleteStock}
        isLoading={isUpdatingAction}
        stockTicker={
          stockToDelete?.canonical_ticker || stockToDelete?.ticker || ''
        }
      />
      {noPortfolioModalOpen && (
        <NoPortfolioModal
          open={noPortfolioModalOpen}
          onClose={() => setNoPortfolioModalOpen(false)}
          onCreatePortfolio={() => setNewPortfolioModalOpen(true)}
        />
      )}
      {newPortfolioModalOpen && (
        <NewPortfolioModal
          open={newPortfolioModalOpen}
          onClose={() => setNewPortfolioModalOpen(false)}
          onIngestionTriggered={onIngestionTriggered}
        />
      )}
    </CardLayout>
  );
};

export default StocksGrid;

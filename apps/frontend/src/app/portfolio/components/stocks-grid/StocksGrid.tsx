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
  ColumnMovedEvent,
  ColumnResizedEvent,
  ColumnState,
  ColumnVisibleEvent,
  FirstDataRenderedEvent,
  IDatasource,
  IGetRowsParams,
} from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import { CardLayout } from '../../../../components/card-layout';
import { resolveFmpSessionPrice } from '../../../../utils';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { LoadingFallbackComponents } from '../../../../components';
import { CommonGrid } from '../../../../components/common-grid';
import { Box, Typography, alpha, CircularProgress } from '@mui/material';
import { useStocksGridStyles } from './StocksGrid.styles';
import { getColumnDefs } from './StocksGrid.columns';
import StocksGridHeader, { ColumnVisibilityOption } from './StocksGridHeader';
import AddStocks from '../add-stocks/AddStocks';
import DeleteStock from '../add-stocks/DeleteStock';
import NewPortfolioModal from '../newportfolio-modal/NewPortfolioModal';
import NoPortfolioModal from '../no-portfolio-modal/NoPortfolioModal';
import { useUpdatePortfolioStockAction } from '../../../../api-hooks/portfolio/useUpdatePortfolioStockAction';
// import { useDeleteSystemWideStock } from '../../../../api-hooks/portfolio/useDeleteSystemWideStock';
import { useGlobalWatchlist } from '../../../../api-hooks/portfolio/useGlobalWatchlist';
import { useAddStocksToPortfolio } from '../../../../api-hooks/portfolio/useAddStocksToPortfolio';
import { useProfile } from '../../../../api-hooks/auth/useAuth';
import { useUserPreferences } from '../../../../api-hooks/user-preferences';
import {
  IngestionTriggerResponse,
  PortfolioStocksDetails,
  UpdatePortfolioStockActionRequest,
} from '@ef-workspace/shared-utility';
import { AddedStockSummary } from '../add-stocks/ExistingStockNtification';
import { FilterOptions } from '../../utils/types';
import { useApiClient } from '../../../../providers/ApiClientProvider';
import {
  getPortfolioStocksDetails,
  getUserPortfolioStocksDetails,
} from '../../../../api/portfolio/portfolio';
import {
  shouldPollIntradayForPortfolioGrid,
  shouldPollIntradayForStock,
  isStockMarketOpen,
  INTRADAY_GRID_REFETCH_MS,
  resolveFmpListingTicker,
} from '../../utils/equityMarketSession';
import {
  buildStockSessionInput,
  type StockSessionInput,
} from '../../utils/exchangeSession.config';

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
  /** Increment (e.g. after ingestion) to force the infinite grid to refetch from the API. */
  gridRefreshToken?: number;
  isLoading?: boolean;
  fetchNextPage?: (...args: unknown[]) => unknown;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onFiltersChange?: (filters: FilterOptions) => void;
}

type SystemWideDeleteRequest = UpdatePortfolioStockActionRequest & {
  ticker?: string;
};

type ColumnLayoutEvent =
  | ColumnMovedEvent<PortfolioStocksDetails>
  | ColumnResizedEvent<PortfolioStocksDetails>
  | ColumnVisibleEvent<PortfolioStocksDetails>;

type ActiveGridSort = {
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

const mergeActiveSortIntoColumnState = (
  columnState: ColumnState[],
  activeSort: ActiveGridSort
): ColumnState[] => {
  return columnState.map((col) => {
    const isSortedColumn = activeSort.sortBy && col.colId === activeSort.sortBy;
    return {
      ...col,
      sort: isSortedColumn ? activeSort.sortOrder ?? null : null,
      sortIndex: isSortedColumn && activeSort.sortOrder ? 0 : null,
    };
  });
};

const normalizeColumnStateForPreferences = (
  columnState: ColumnState[]
): ColumnState[] => {
  return columnState.map((col) => ({
    ...col,
    // Persist user-controlled pixel widths. If flex is restored with width,
    // AG Grid can recalculate the column and ignore the saved width.
    flex: null,
  }));
};

const getColumnDefinitionId = (
  columnDef: ColDef<PortfolioStocksDetails>
): string | undefined => {
  if (columnDef.colId) return columnDef.colId;
  if (typeof columnDef.field === 'string') return columnDef.field;
  return undefined;
};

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

const resolveGridSessionInput = (
  sym: string,
  sessionByTicker: Map<string, StockSessionInput>
): StockSessionInput => sessionByTicker.get(sym) ?? { ticker: sym };

const CompareStocksModal = lazy(
  () => import('../compare-stocks/CompareStocksModal')
);

/** Max tickers per batch for realtime / EOD insights (first visible rows only; not scroll-driven). */
const GRID_VIEWPORT_MAX_REALTIME_SYMBOLS = 20;
/** Throttle viewport-driven symbol re-subscription during scroll. */
const GRID_VIEWPORT_SYMBOL_REFRESH_THROTTLE_MS = 250;

/** Collapse rapid infinite-grid scope updates (e.g. country + userId settling) into one cache purge. */
const INFINITE_SCOPE_REFRESH_DEBOUNCE_MS = 100;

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

  // Load preferences from database
  const {
    preferences,
    setPreference,
    setPreferencesBulk,
    isLoading: preferencesLoading,
  } = useUserPreferences('portfolio');

  // Track if initial preference values have been set locally to prevent feedback loops
  const [preferencesApplied, setPreferencesApplied] = useState(false);
  const lastSavedFiltersRef = useRef<string>('');
  const isLayoutAppliedRef = useRef(false);
  const isRestoringLayoutRef = useRef(false);
  const [activeTab, setActiveTab] = useState<'country' | 'watchlist'>(
    'country'
  );

  const [filters, setFilters] = useState<FilterOptions>({
    sectors: [],
    sentiments: [],
    marketCaps: [],
  });

  useEffect(() => {
    if (!preferencesLoading && preferences && !preferencesApplied) {
      if (preferences.filters) {
        setFilters(preferences.filters as FilterOptions);
      }
      if (preferences.activeSort) {
        setActiveSort(preferences.activeSort as ActiveGridSort);
      }
      setPreferencesApplied(true);
    }
  }, [preferences, preferencesApplied, preferencesLoading]);

  const handleGridFiltersChange = useCallback((next: FilterOptions) => {
    setFilters((prev) => {
      const sameSectors =
        prev.sectors.length === next.sectors.length &&
        prev.sectors.every((v, i) => v === next.sectors[i]);
      const sameSentiments =
        prev.sentiments.length === next.sentiments.length &&
        prev.sentiments.every((v, i) => v === next.sentiments[i]);
      const sameMarketCaps =
        prev.marketCaps.length === next.marketCaps.length &&
        prev.marketCaps.every((v, i) => v === next.marketCaps[i]);
      if (sameSectors && sameSentiments && sameMarketCaps) {
        return prev;
      }
      return next;
    });
  }, []);
  const [scopeAvailableSectors, setScopeAvailableSectors] = useState<string[]>(
    []
  );
  const filtersKey = useMemo(
    () =>
      JSON.stringify({
        s: filters.sectors,
        n: filters.sentiments,
        m: filters.marketCaps,
      }),
    [filters]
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

  const extractSectorsFromRows = useCallback(
    (rows: PortfolioStocksDetails[]) => {
      const sectors = new Set<string>();
      for (const row of rows) {
        const sector = (row?.sector || '').trim();
        if (sector) sectors.add(sector);
      }
      return Array.from(sectors).sort((a, b) => a.localeCompare(b));
    },
    []
  );

  /** Watchlist tab is commented out in the UI; avoid leaving the grid on watchlist-only data. */
  useEffect(() => {
    if (activeTab === 'watchlist') {
      setActiveTab('country');
    }
  }, [activeTab]);
  useEffect(() => {
    onFiltersChange?.(filters);
    if (preferencesApplied && preferences) {
      const filtersStr = JSON.stringify(filters);
      const savedFiltersStr = JSON.stringify(preferences.filters || {});
      if (
        filtersStr !== savedFiltersStr &&
        filtersStr !== lastSavedFiltersRef.current
      ) {
        lastSavedFiltersRef.current = filtersStr;
        setPreference('filters', filters);
      }
    }
  }, [
    filters,
    onFiltersChange,
    preferences,
    preferencesApplied,
    setPreference,
  ]);
  const [addStocksModalOpen, setAddStocksModalOpen] = useState(false);
  const [deleteStockModalOpen, setDeleteStockModalOpen] = useState(false);
  const [stockToDelete, setStockToDelete] = useState<
    (PortfolioStocksDetails & { isGlobal?: boolean }) | null
  >(null);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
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

  /** First-page tickers for FMP realtime/EOD only (updated on scope/load/sort — not on scroll). */
  const [priceSubscriptionSymbols, setPriceSubscriptionSymbols] = useState<
    string[]
  >([]);
  /** Infinite row model: session metadata from loaded/viewport rows (`stocksData` is empty). */
  const [gridSessionByTicker, setGridSessionByTicker] = useState<
    Record<string, StockSessionInput>
  >({});

  /** Server / AG Grid block size for infinite scroll; roughly one visible page plus buffer. */
  const INFINITE_BLOCK_SIZE = 50;
  /** Keep slow portfolio DB calls from piling up while the user scrolls. */
  const INFINITE_MAX_CONCURRENT_REQUESTS = 1;
  /** Coalesce small scroll movements into a single next-block fetch. */
  const INFINITE_BLOCK_LOAD_DEBOUNCE_MS = 150;
  /** In infinite mode: hide placeholder rows until the first block is applied to the grid. */
  const [isAwaitingFirstRows, setIsAwaitingFirstRows] = useState(
    () => !propData
  );
  /** Portfolio mode: first page loaded with zero rows (e.g. assigned markets exclude all holdings). */
  const [portfolioMarketEmpty, setPortfolioMarketEmpty] = useState(false);
  const [activeSort, setActiveSort] = useState<ActiveGridSort>({});
  const [columnVisibilityById, setColumnVisibilityById] = useState<
    Record<string, boolean>
  >({});
  /** Bumped to force a new infinite datasource instance so AG Grid refetches (e.g. after priority sort change). */
  const [infiniteDsEpoch, setInfiniteDsEpoch] = useState(0);

  /** Single key for infinite-grid reloads: avoids redundant purge+refetch when many deps settle at once. */
  const infiniteReloadScopeKey = useMemo(
    () =>
      [
        viewMode,
        activePortfolioId ?? '',
        selectedCountry ?? '',
        activeTab,
        filtersKey,
        activeSort.sortBy ?? '',
        activeSort.sortOrder ?? '',
        profile?.user_id ?? '',
      ].join('|'),
    [
      viewMode,
      activePortfolioId,
      selectedCountry,
      activeTab,
      filtersKey,
      activeSort.sortBy,
      activeSort.sortOrder,
      profile?.user_id,
    ]
  );

  const prevInfiniteReloadScopeKeyRef = useRef<string | null>(null);
  /** Latest portfolio/country/tab; used to discard stale async fetches after navigation. */
  const dataGridScopeRef = useRef('');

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
    }
  }, [propData, extractSectorsFromRows]);

  useEffect(() => {
    // Prevent sector options from leaking across scope changes (aligned with `dataGridScopeRef`).
    // Do NOT depend on `filtersKey` — changing sector/sentiment filters must not clear this list;
    // otherwise the filter panel shows "No sectors in selected scope" while rows still load.
    if (propData) return;
    setScopeAvailableSectors([]);
  }, [
    propData,
    viewMode,
    activePortfolioId,
    selectedCountry,
    activeTab,
    activeSort.sortBy,
    activeSort.sortOrder,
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
    () => getColumnDefs(styles, viewMode, isAdmin),
    [styles, viewMode, isAdmin]
  );

  const columnOptions = useMemo<ColumnVisibilityOption[]>(() => {
    return columnDefs
      .map((columnDef) => {
        const colId = getColumnDefinitionId(columnDef);
        if (!colId) return null;
        return {
          colId,
          label: columnDef.headerName || colId,
          visible: columnVisibilityById[colId] ?? true,
        };
      })
      .filter((option): option is ColumnVisibilityOption => option !== null);
  }, [columnDefs, columnVisibilityById]);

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
      // If we are in market mode, we use globalWatchlistData (fetched from backend which filters by 'Active')
      // Filter here for consistency with portfolio watchlist behaviour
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
  const viewportSymbolRefreshTimerRef = useRef<number | null>(null);

  const mergeGridSessionFromRows = useCallback(
    (rows: PortfolioStocksDetails[]) => {
      if (rows.length === 0) return;
      setGridSessionByTicker((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const row of rows) {
          const key = resolveFmpListingTicker(row);
          if (!key) continue;
          const input = buildStockSessionInput(row);
          const prevJson = JSON.stringify(prev[key]);
          const nextJson = JSON.stringify(input);
          if (prevJson !== nextJson) {
            next[key] = input;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    },
    []
  );

  const updatePriceSymbolsFromRows = useCallback(
    (rows: PortfolioStocksDetails[]) => {
      const viewportRows = rows.slice(0, GRID_VIEWPORT_MAX_REALTIME_SYMBOLS);
      mergeGridSessionFromRows(viewportRows);
      const tickers = viewportRows
        .map((r) => resolveFmpListingTicker(r))
        .filter(Boolean);
      setPriceSubscriptionSymbols((prev) => {
        const nextKey = [...tickers].sort().join('|');
        const prevKey = [...prev].sort().join('|');
        return nextKey === prevKey ? prev : tickers;
      });
    },
    [mergeGridSessionFromRows]
  );

  const refreshPriceSubscriptionSymbols = useCallback(() => {
    if (propData) {
      updatePriceSymbolsFromRows(stocksData);
      return;
    }
    const api = gridRef.current?.api;
    if (!api) return;
    const tickers: string[] = [];
    const viewportRows: PortfolioStocksDetails[] = [];
    const firstDisplayed = Math.max(0, api.getFirstDisplayedRowIndex?.() ?? 0);
    const lastDisplayedRaw = api.getLastDisplayedRowIndex?.() ?? firstDisplayed;
    const lastDisplayed = Math.max(firstDisplayed, lastDisplayedRaw);
    const endIndex = Math.min(
      lastDisplayed,
      firstDisplayed + GRID_VIEWPORT_MAX_REALTIME_SYMBOLS - 1
    );

    for (let i = firstDisplayed; i <= endIndex; i++) {
      const node = api.getDisplayedRowAtIndex(i);
      const row = node?.data as PortfolioStocksDetails | undefined;
      if (row) viewportRows.push(row);
      const t = resolveFmpListingTicker(row ?? {});
      if (t) tickers.push(t);
    }
    mergeGridSessionFromRows(viewportRows);
    setPriceSubscriptionSymbols((prev) => {
      const nextKey = [...tickers].sort().join('|');
      const prevKey = [...prev].sort().join('|');
      return nextKey === prevKey ? prev : tickers;
    });
  }, [
    propData,
    stocksData,
    updatePriceSymbolsFromRows,
    mergeGridSessionFromRows,
  ]);

  const scheduleViewportSymbolRefresh = useCallback(() => {
    if (propData) return;
    if (viewportSymbolRefreshTimerRef.current != null) return;
    viewportSymbolRefreshTimerRef.current = window.setTimeout(() => {
      viewportSymbolRefreshTimerRef.current = null;
      refreshPriceSubscriptionSymbols();
    }, GRID_VIEWPORT_SYMBOL_REFRESH_THROTTLE_MS);
  }, [propData, refreshPriceSubscriptionSymbols]);

  useEffect(() => {
    return () => {
      if (viewportSymbolRefreshTimerRef.current != null) {
        window.clearTimeout(viewportSymbolRefreshTimerRef.current);
        viewportSymbolRefreshTimerRef.current = null;
      }
    };
  }, []);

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
  ]);

  const [sessionClock, setSessionClock] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setSessionClock((n) => n + 1), 60_000);
    return () => window.clearInterval(id);
  }, []);

  /** Client-side mode: keep subscription tickers aligned with rendered rows. */
  useEffect(() => {
    if (!propData) return;
    refreshPriceSubscriptionSymbols();
  }, [propData, stocksData, refreshPriceSubscriptionSymbols]);

  const fmpSymbols = useMemo(() => {
    if (priceSubscriptionSymbols.length === 0) return [];
    if (propData) {
      const allowed = new Set(
        stocksData.map((r) => resolveFmpListingTicker(r)).filter(Boolean)
      );
      return priceSubscriptionSymbols.filter((t) => allowed.has(t));
    }
    return priceSubscriptionSymbols;
  }, [propData, stocksData, priceSubscriptionSymbols]);

  const stockSessionByTicker = useMemo(() => {
    const map = new Map<string, StockSessionInput>();
    for (const row of stocksData) {
      const key = resolveFmpListingTicker(row);
      if (!key) continue;
      map.set(key, buildStockSessionInput(row));
    }
    for (const [key, input] of Object.entries(gridSessionByTicker)) {
      if (!map.has(key)) {
        map.set(key, input);
      }
    }
    return map;
  }, [stocksData, gridSessionByTicker]);

  const pollIntraday = useMemo(() => {
    void sessionClock;
    const country = (selectedCountry || '').trim().toLowerCase();
    if (country && country !== 'global') {
      return shouldPollIntradayForPortfolioGrid(selectedCountry, viewMode);
    }
    if (fmpSymbols.length === 0) {
      return shouldPollIntradayForPortfolioGrid(selectedCountry, viewMode);
    }
    return fmpSymbols.some((sym) =>
      shouldPollIntradayForStock(
        resolveGridSessionInput(sym, stockSessionByTicker)
      )
    );
  }, [
    selectedCountry,
    viewMode,
    sessionClock,
    fmpSymbols,
    stockSessionByTicker,
  ]);

  const { data: realtimeBySymbol = {} } = useRealtimePrices(
    fmpSymbols,
    fmpSymbols.length > 0 && pollIntraday,
    {
      refetchInterval: pollIntraday ? INTRADAY_GRID_REFETCH_MS : false,
      refetchIntervalInBackground: false,
    }
  );

  const { data: eodBySymbol = {} } = useHistoricalPriceEod(
    fmpSymbols,
    7,
    fmpSymbols.length > 0
  );

  const gridLiveDayPctByTicker = useMemo(() => {
    const out: Record<string, number> = {};
    if (fmpSymbols.length === 0) return out;
    for (const sym of fmpSymbols) {
      const isMarketOpen = isStockMarketOpen(
        resolveGridSessionInput(sym, stockSessionByTicker)
      );
      const intraday = isMarketOpen ? realtimeBySymbol[sym] : undefined;
      const fmpSession = resolveFmpSessionPrice(
        intraday,
        eodBySymbol[sym],
        isMarketOpen
      );
      if (fmpSession.status === 'ok' && fmpSession.source !== 'none') {
        out[sym] = fmpSession.percentChange;
      }
    }
    return out;
  }, [fmpSymbols, realtimeBySymbol, eodBySymbol, stockSessionByTicker]);

  const gridLiveLastPriceByTicker = useMemo(() => {
    const out: Record<string, number> = {};
    if (fmpSymbols.length === 0) return out;

    for (const sym of fmpSymbols) {
      const isMarketOpen = isStockMarketOpen(
        resolveGridSessionInput(sym, stockSessionByTicker)
      );
      const intraday = isMarketOpen ? realtimeBySymbol[sym] : undefined;
      const fmpSession = resolveFmpSessionPrice(
        intraday,
        eodBySymbol[sym],
        isMarketOpen
      );
      if (
        fmpSession.status === 'ok' &&
        fmpSession.source !== 'none' &&
        fmpSession.currentPrice !== undefined
      ) {
        out[sym] = fmpSession.currentPrice;
      }
    }

    return out;
  }, [fmpSymbols, realtimeBySymbol, eodBySymbol, stockSessionByTicker]);

  const availableSectors = useMemo(() => {
    if (propData) return extractSectorsFromRows(baseStocksData);
    return scopeAvailableSectors;
  }, [propData, baseStocksData, scopeAvailableSectors, extractSectorsFromRows]);

  useEffect(() => {
    const api = gridRef.current?.api;
    if (!api) return;
    try {
      api.refreshCells({
        columns: [
          'day_price_change_pct',
          'last_price_usd',
          'position_value_local',
        ],
        force: true,
      });
    } catch {
      /* grid not ready */
    }
  }, [gridLiveDayPctByTicker, gridLiveLastPriceByTicker]);

  const handleCompare = () => {
    setCompareModalOpen(true);
  };

  const handleCloseModal = () => {
    setCompareModalOpen(false);
  };

  const handleAddStocks = (
    stocks: string[],
    portfolioId: number,
    _name: string,
    catalog_ids?: string[],
    canonical_tickers?: string[],
    metadata?: AddedStockSummary[]
  ) => {
    addStocksToPortfolioMutation(
      { id: portfolioId, tickers: stocks, catalog_ids, canonical_tickers },
      {
        onSuccess: (response: IngestionTriggerResponse) => {
          setAddStocksModalOpen(false);
          // Refresh the grid so the newly added stock appears immediately
          // (Ag-Grid Infinite Row Model needs an explicit refresh)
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
    action: UpdatePortfolioStockActionRequest['action'],
    isGlobal?: boolean,
    stock?: PortfolioStocksDetails
  ) => {
    updateAction({
      portfolioId,
      stockId,
      request: { action },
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
          request: {
            action: 'Delete',
            ticker:
              stockToDelete.ticker ||
              stockToDelete.canonical_ticker ||
              undefined,
          } as SystemWideDeleteRequest,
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
          true, // include sentiment_reasons so Flag column shows keywords (e.g. "Financial & Earnings")
          activeSort.sortBy,
          activeSort.sortOrder,
          filters.sectors,
          filters.sentiments
        );
      } else {
        result = await getUserPortfolioStocksDetails(
          apiClient,
          selectedCountry,
          profile?.user_id,
          INFINITE_BLOCK_SIZE,
          offset,
          activeTab === 'watchlist' ? 'Active' : undefined,
          true, // include sentiment_reasons so Flag column shows keywords (e.g. "Financial & Earnings")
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
      getRows: async (params: IGetRowsParams) => {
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

          if (startRow === 0 && gridRef.current?.api) {
            gridRef.current.api.showLoadingOverlay();
          }

          const block = await loadBlock(offset);

          if (block) {
            const rowsForGrid = block.rows;

            if (
              filters.sectors.length === 0 &&
              filters.sentiments.length === 0
            ) {
              setScopeAvailableSectors((prev) => {
                const merged = new Set(prev);
                for (const row of rowsForGrid) {
                  const sector = (row?.sector || '').trim();
                  if (sector) merged.add(sector);
                }
                return Array.from(merged).sort((a, b) => a.localeCompare(b));
              });
            }
            params.successCallback(
              rowsForGrid,
              block.hasNextPage ? -1 : block.total
            );
            markFirstPageSettled(rowsForGrid.length);
            if (startRow === 0) {
              updatePriceSymbolsFromRows(rowsForGrid);
            }
            if (gridRef.current?.api) {
              gridRef.current.api.hideOverlay();
            }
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
    activeSort.sortBy,
    activeSort.sortOrder,
    filters.sectors,
    filters.sentiments,
    updatePriceSymbolsFromRows,
  ]);

  const gridInfiniteDatasource = useMemo(() => {
    void infiniteDsEpoch;
    return {
      getRows: (params: IGetRowsParams) => dataSource.getRows(params),
    } as IDatasource;
  }, [dataSource, infiniteDsEpoch]);

  /** Full reload of infinite rows (new sort order from API). New datasource identity + AG Grid purge. */
  const refreshGridData = useCallback(() => {
    setPriceSubscriptionSymbols([]);
    setGridSessionByTicker({});
    if (propData) {
      scrollGridToTop();
      return;
    }
    // Single reload path: bump datasource identity once.
    // Avoid combining this with explicit API cache refresh calls, which can duplicate
    // block-0 requests and create request bursts on initial render/scope changes.
    setInfiniteDsEpoch((n) => n + 1);
    scrollGridToTop();
  }, [propData, scrollGridToTop]);

  refreshGridDataRef.current = refreshGridData;

  // Trigger loading overlay immediately when market or portfolio changes to prevent blank screen
  useEffect(() => {
    if (gridRef.current?.api && !propData) {
      gridRef.current.api.showLoadingOverlay();
    }
  }, [selectedCountry, activePortfolioId, viewMode, propData]);

  /** Reset infinite grid when scope changes. Skip first run (AG Grid already loads block 0; immediate refresh duplicated offset=0). Debounce rapid scope churn (profile/country settling). */
  useEffect(() => {
    if (propData) return;
    const next = infiniteReloadScopeKey;
    const prev = prevInfiniteReloadScopeKeyRef.current;
    if (prev === null) {
      prevInfiniteReloadScopeKeyRef.current = next;
      return;
    }
    if (prev === next) return;
    prevInfiniteReloadScopeKeyRef.current = next;
    const t = window.setTimeout(() => {
      refreshGridData();
    }, INFINITE_SCOPE_REFRESH_DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [propData, infiniteReloadScopeKey, refreshGridData]);

  const syncColumnVisibilityFromState = useCallback(
    (columnState: ColumnState[]) => {
      setColumnVisibilityById((prev) => {
        const next = { ...prev };
        let changed = false;

        for (const column of columnState) {
          if (!column.colId) continue;
          const visible = !column.hide;
          if (next[column.colId] !== visible) {
            next[column.colId] = visible;
            changed = true;
          }
        }

        return changed ? next : prev;
      });
    },
    []
  );

  const persistColumnStatePreferences = useCallback(
    (columnState: ColumnState[], sort: ActiveGridSort = activeSort) => {
      if (!preferencesApplied || !preferences) return;
      setPreferencesBulk({
        activeSort: sort,
        columnState: mergeActiveSortIntoColumnState(
          normalizeColumnStateForPreferences(columnState),
          sort
        ),
      });
    },
    [activeSort, preferences, preferencesApplied, setPreferencesBulk]
  );

  const handleSortChanged = useCallback(() => {
    if (!isLayoutAppliedRef.current || isRestoringLayoutRef.current) return;

    const api = gridRef.current?.api;
    if (!api) return;
    const columnState = api.getColumnState();
    const sortedCols = columnState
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
      persistColumnStatePreferences(columnState, nextSort);
      return nextSort;
    });
  }, [persistColumnStatePreferences]);

  const handleColumnChanged = useCallback(
    (event: ColumnLayoutEvent) => {
      // Ignore programmatic updates from the API to prevent loops, but allow all other events (including user drag-and-drop)
      if (event?.source === 'api') return;
      if ('finished' in event && !event.finished) return;

      const api = gridRef.current?.api;
      if (!api) return;
      const columnState = api.getColumnState();
      syncColumnVisibilityFromState(columnState);
      persistColumnStatePreferences(columnState);
    },
    [persistColumnStatePreferences, syncColumnVisibilityFromState]
  );

  const handleColumnVisibilityChange = useCallback(
    (colId: string, visible: boolean) => {
      const api = gridRef.current?.api;
      if (!api) return;

      api.applyColumnState({
        state: [{ colId, hide: !visible }],
      });

      const columnState = api.getColumnState();
      syncColumnVisibilityFromState(columnState);
      persistColumnStatePreferences(columnState);
    },
    [persistColumnStatePreferences, syncColumnVisibilityFromState]
  );

  const applySavedColumnStateOnce = useCallback(
    (api = gridRef.current?.api) => {
      if (!api || !preferencesApplied || isLayoutAppliedRef.current) return;

      isRestoringLayoutRef.current = true;
      try {
        if (Array.isArray(preferences?.columnState)) {
          api.applyColumnState({
            state: mergeActiveSortIntoColumnState(
              normalizeColumnStateForPreferences(
                preferences.columnState as ColumnState[]
              ),
              activeSort
            ),
            applyOrder: true,
          });
        } else if (activeSort.sortBy && activeSort.sortOrder) {
          api.applyColumnState({
            state: [
              {
                colId: activeSort.sortBy,
                sort: activeSort.sortOrder,
                sortIndex: 0,
              },
            ],
            defaultState: { sort: null, sortIndex: null },
          });
        }
      } finally {
        isRestoringLayoutRef.current = false;
      }

      syncColumnVisibilityFromState(api.getColumnState());
      isLayoutAppliedRef.current = true;
    },
    [
      activeSort,
      preferences?.columnState,
      preferencesApplied,
      syncColumnVisibilityFromState,
    ]
  );

  const handleFirstDataRendered = useCallback(
    (params: FirstDataRenderedEvent<PortfolioStocksDetails>) => {
      if (scheduleViewportSymbolRefresh) {
        scheduleViewportSymbolRefresh();
      }
      requestAnimationFrame(() => applySavedColumnStateOnce(params.api));
    },
    [applySavedColumnStateOnce, scheduleViewportSymbolRefresh]
  );

  useEffect(() => {
    requestAnimationFrame(() => applySavedColumnStateOnce());
  }, [applySavedColumnStateOnce]);

  /** Infinite row model does not refetch from React Query invalidation alone. */
  useEffect(() => {
    if (propData) return;
    if (!gridRefreshToken) return;
    refreshGridData();
  }, [gridRefreshToken, propData, refreshGridData]);

  // Intentionally avoid automatic cache-driven reload loops for live updates.
  // Grid reloads happen only from explicit user actions/scope changes.

  return (
    <CardLayout variant="grey" sx={styles.cardLayout}>
      <StocksGridHeader
        activeTab={activeTab}
        availableSectors={availableSectors}
        columnOptions={columnOptions}
        filterScopeKey={filterScopeKey}
        onAddStocks={() => setAddStocksModalOpen(true)}
        onColumnVisibilityChange={handleColumnVisibilityChange}
        onCompare={handleCompare}
        onFilterChange={handleGridFiltersChange}
        onTabChange={setActiveTab}
        styles={styles}
        title={title}
      />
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
                bgcolor: (theme) =>
                  alpha(theme.palette.background.default, 0.92),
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
          maxConcurrentDatasourceRequests={INFINITE_MAX_CONCURRENT_REQUESTS}
          blockLoadDebounceMillis={INFINITE_BLOCK_LOAD_DEBOUNCE_MS}
          rowData={propData ? stocksData : undefined}
          datasource={
            propData || !preferencesApplied ? undefined : gridInfiniteDatasource
          }
          columnDefs={columnDefs}
          maintainColumnOrder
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
          onSortChanged={handleSortChanged}
          onColumnResized={handleColumnChanged}
          onColumnMoved={handleColumnChanged}
          onColumnVisible={handleColumnChanged}
          onBodyScroll={scheduleViewportSymbolRefresh}
          onModelUpdated={scheduleViewportSymbolRefresh}
          onFirstDataRendered={handleFirstDataRendered}
          context={{
            onUpdateAction: handleUpdateStockAction,
            onDeleteStock: handleDeleteStock,
            onNoPortfolio: () => setNoPortfolioModalOpen(true),
            isAdmin: isAdmin,
            activePortfolioId,
            refreshGrid: refreshGridData,
            gridLiveDayPctByTicker,
            gridLiveLastPriceByTicker,
            pollIntraday,
            activeSortBy: activeSort.sortBy,
          }}
        />
      </Box>
      {compareModalOpen && (
        <Suspense fallback={<LoadingFallbackComponents />}>
          <CompareStocksModal
            open={compareModalOpen}
            onClose={handleCloseModal}
            selectedStocks={[]}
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

import { SectionHeader, LoadingFallbackComponents } from '../../components';
import CommonContainer from '../../components/common-container/CommonContainer';
import { SectionHeaderComponent } from './components/portfolio-header';
import { PortfolioCardFlex } from './components/portfolio-card';
import {
  lazy,
  Suspense,
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { Grid } from '@mui/material';
import { useInView } from 'react-intersection-observer';
import HorizontalNav from './components/horizontal-nav/HorizontalNav';
import { DeletePortfolioModal } from './components/delete-portfolio';
import { usePortfolioPageStyles } from './PortfolioPage.styles';
import EditPortfolio from './components/edit-portfolio/EditPortfolio';
import { useUserPortfolios } from '../../api-hooks/portfolio/useUserPortfolios';
import { useUpdatePortfolio } from '../../api-hooks/portfolio/useUpdatePortfolio';
import { useActiveMarkets } from '../../api-hooks/portfolio/useActiveMarkets';
import {
  IngestionTriggerResponse,
  StockIngestionJobProgress,
  UserPortfolio,
} from '@ef-workspace/shared-utility';
import { useProfile } from '../../api-hooks/auth/useAuth';
import { useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import {
  flushPortfolioCache,
  getPortfolioStocksDetails,
} from '../../api/portfolio/portfolio';
import { CircularProgress, Box as MuiBox } from '@mui/material';
import StockIngestionJobsPanel from './components/ingestion-jobs/StockIngestionJobsPanel';
import { useSearchParams } from 'react-router';
import SuccessSummaryModal, {
  AddedStockSummary,
  SuccessSummaryModalVariant,
} from './components/add-stocks/ExistingStockNtification';
import { enrichAddedStockSummariesFromPortfolioRows } from './utils/portfolioHoldingsMatch';
import StocksGrid from './components/stocks-grid/StocksGrid';
import { FilterOptions } from './utils/types';

const extractIngestionJobIds = (response: unknown): number[] => {
  const r = response as Record<string, unknown>;
  const ids: number[] = [];
  const push = (v: unknown) => {
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
      ids.push(v);
      return;
    }
    if (typeof v === 'string' && /^\d+$/.test(v)) {
      const n = parseInt(v, 10);
      if (n > 0) ids.push(n);
    }
  };
  push(r?.job_id);
  push(r?.request_id);
  const jobs = r?.jobs;
  if (Array.isArray(jobs)) {
    for (const item of jobs) {
      if (typeof item === 'number') push(item);
      else if (item && typeof item === 'object') {
        const o = item as Record<string, unknown>;
        push(o.job_id);
        push(o.request_id);
      }
    }
  }
  return [...new Set(ids)];
};

const summariesFromIngestionJob = (
  job: StockIngestionJobProgress
): AddedStockSummary[] => {
  const req = job.requested_tickers || [];
  const rawCan = job.canonical_tickers;
  const can = Array.isArray(rawCan)
    ? rawCan.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const n = Math.max(req.length, can.length);
  const out: AddedStockSummary[] = [];
  for (let i = 0; i < n; i++) {
    const ticker = (can[i] || req[i] || '').trim();
    if (!ticker) continue;
    out.push({
      ticker,
      companyName: ticker,
      marketName: 'Global',
      status: 'Added',
    });
  }
  return out;
};

const News = lazy(() => import('./components/news/News'));
const UpcomingEarnings = lazy(
  () => import('./components/upcoming-earnings/UpcomingEarnings')
);
const Alerts = lazy(() => import('./components/alerts/Alerts'));
const SectorAllocation = lazy(
  () => import('./components/sector-allocation/SectorAllocation')
);
const PortfolioValue = lazy(
  () => import('./components/portfolio-value/PortfolioValue')
);
const PortfolioAnalysis = lazy(
  () => import('./components/portfolio-analysis/PortfolioAnalysis')
);

const PortfolioPage = () => {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [isJobsPanelOpen, setIsJobsPanelOpen] = useState(false);
  const [portfolioToEdit, setPortfolioToEdit] = useState<UserPortfolio | null>(
    null
  );
  const { mutate: updatePortfolio, isPending: isUpdatePortfolioPending } =
    useUpdatePortfolio();
  const queryClient = useQueryClient();
  const apiClient = useApiClient();
  const styles = usePortfolioPageStyles();

  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [successModalData, setSuccessModalData] = useState<AddedStockSummary[]>(
    []
  );
  const [successModalVariant, setSuccessModalVariant] =
    useState<SuccessSummaryModalVariant>('full_success');
  const [trackedIngestionJobIds, setTrackedIngestionJobIds] = useState<
    number[]
  >([]);
  const [stocksGridRefreshToken, setStocksGridRefreshToken] = useState(0);
  const [stockFilters, setStockFilters] = useState<FilterOptions>({
    sectors: [],
    sentiments: [],
    marketCaps: [],
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const urlViewMode = searchParams.get('mode') as 'market' | 'portfolio' | null;
  const urlCountry = searchParams.get('country');
  const urlPortfolioId = searchParams.get('portfolioId');

  const localViewMode = localStorage.getItem('ef_portfolio_viewMode') as
    | 'market'
    | 'portfolio'
    | null;
  const localCountry = localStorage.getItem('ef_portfolio_country');
  const localPortfolioId = localStorage.getItem('ef_portfolio_portfolioId');

  const { data: profile, isLoading: profileLoading } = useProfile();
  const isAdmin = profile?.role?.trim().toLowerCase() === 'admin';

  const bumpStocksGridRefresh = useCallback(() => {
    setStocksGridRefreshToken((n) => n + 1);
    // 'portfolio' prefix invalidates all portfolio queries (holdings, jobs, analysis, etc.)
    void queryClient.invalidateQueries({ queryKey: ['portfolio'] });
    void queryClient.invalidateQueries({ queryKey: ['user'] });
    void queryClient.invalidateQueries({ queryKey: ['global-watchlist'] });
    // 'user_markets' and 'user-portfolios' are handled implicitly or don't need redundant invalidation
  }, [queryClient]);

  const successModalVariantRef = useRef(successModalVariant);
  successModalVariantRef.current = successModalVariant;

  const handleSuccessModalClose = useCallback(() => {
    const wasFullSuccess = successModalVariantRef.current === 'full_success';
    setSuccessModalOpen(false);
    if (wasFullSuccess) {
      setIsJobsPanelOpen(false);
      bumpStocksGridRefresh();
    }
  }, [bumpStocksGridRefresh]);

  const initialCountry = urlCountry || localCountry || '';
  const initialViewMode = urlViewMode || localViewMode || 'market';
  const initialPortfolioId = urlPortfolioId
    ? parseInt(urlPortfolioId, 10)
    : localPortfolioId
      ? parseInt(localPortfolioId, 10)
      : null;

  const [selectedCountry, setSelectedCountryState] =
    useState<string>(initialCountry);
  const [viewMode, setViewModeState] = useState<'market' | 'portfolio'>(
    initialViewMode
  );
  const [selectedPortfolioId, setSelectedPortfolioIdState] = useState<
    number | null
  >(initialPortfolioId);

  // Sync URL smoothly on mount if we had local storage but no URL params
  useEffect(() => {
    if (
      !urlViewMode ||
      (!urlCountry && viewMode === 'market') ||
      (!urlPortfolioId && viewMode === 'portfolio')
    ) {
      setSearchParams(
        (prev) => {
          const newParams = new URLSearchParams(prev);
          newParams.set('mode', viewMode);
          if (selectedCountry) newParams.set('country', selectedCountry);
          if (selectedPortfolioId)
            newParams.set('portfolioId', selectedPortfolioId.toString());
          return newParams;
        },
        { replace: true }
      );
    }
  }, []);

  const setViewMode = useCallback(
    (mode: 'market' | 'portfolio') => {
      setViewModeState(mode);
      localStorage.setItem('ef_portfolio_viewMode', mode);
      setSearchParams((prev) => {
        const newParams = new URLSearchParams(prev);
        newParams.set('mode', mode);
        return newParams;
      });
    },
    [setSearchParams]
  );

  const setSelectedCountry = useCallback(
    (country: string) => {
      setSelectedCountryState(country);
      localStorage.setItem('ef_portfolio_country', country);
      setSearchParams((prev) => {
        const newParams = new URLSearchParams(prev);
        newParams.set('country', country);
        return newParams;
      });
    },
    [setSearchParams]
  );

  const setSelectedPortfolioId = useCallback(
    (id: number | null) => {
      setSelectedPortfolioIdState(id);
      if (id !== null) {
        localStorage.setItem('ef_portfolio_portfolioId', id.toString());
      } else {
        localStorage.removeItem('ef_portfolio_portfolioId');
      }
      setSearchParams((prev) => {
        const newParams = new URLSearchParams(prev);
        if (id !== null) {
          newParams.set('portfolioId', id.toString());
        } else {
          newParams.delete('portfolioId');
        }
        return newParams;
      });
    },
    [setSearchParams]
  );

  const { data: userPortfolios, isLoading: portfoliosLoading } =
    useUserPortfolios(profile?.user_id ?? 0);
  const { data: activeMarketsData } = useActiveMarkets(profile?.user_id || 0);

  const defaultPortfolioId = useMemo(() => {
    if (!userPortfolios?.length) return null;
    const defaultNamed = userPortfolios.find(
      (p) => p.portfolio_name?.trim().toLowerCase() === 'default'
    );
    return Number(defaultNamed?.portfolio_id ?? userPortfolios[0].portfolio_id);
  }, [userPortfolios]);

  /**
   * Keep URL/state aligned with a portfolio the current user actually has (prefer "Default", else first).
   * Runs in **both** market and portfolio mode so a stale `portfolioId` from a prior user/session does not
   * stay in the URL while market-backed widgets (sector allocation, portfolio value) would otherwise
   * request another user's portfolio id.
   */
  useEffect(() => {
    if (portfoliosLoading || !userPortfolios?.length) {
      return;
    }
    const validIds = new Set(userPortfolios.map((p) => Number(p.portfolio_id)));
    const current =
      selectedPortfolioId != null ? Number(selectedPortfolioId) : NaN;
    const next =
      Number.isFinite(current) && validIds.has(current)
        ? current
        : defaultPortfolioId ?? Number(userPortfolios[0].portfolio_id);

    if (next !== selectedPortfolioId) {
      setSelectedPortfolioId(next);
    }
  }, [
    portfoliosLoading,
    userPortfolios,
    selectedPortfolioId,
    defaultPortfolioId,
    setSelectedPortfolioId,
  ]);

  const activePortfolioId =
    selectedPortfolioId != null &&
      userPortfolios?.some(
        (p) => Number(p.portfolio_id) === Number(selectedPortfolioId)
      )
      ? Number(selectedPortfolioId)
      : defaultPortfolioId;

  const activePortfolio = userPortfolios?.find(
    (p) => Number(p.portfolio_id) === Number(activePortfolioId)
  );
  const activePortfolioName =
    activePortfolio?.portfolio_name || 'Portfolio Stocks';

  /** Summary + grid: use selected portfolio id from URL/state while the portfolio list is still loading so requests run in parallel (avoid waiting for `userPortfolios` before `portfolioId > 0`). */
  const dataPortfolioId = useMemo(() => {
    if (viewMode !== 'portfolio') return 0;
    if (portfoliosLoading && selectedPortfolioId != null) {
      return Number(selectedPortfolioId);
    }
    return activePortfolioId ?? 0;
  }, [viewMode, portfoliosLoading, selectedPortfolioId, activePortfolioId]);

  // Market cards that are portfolio-backed (sector allocation/value trend)
  // should use a real user portfolio instead of 0. Prefer `activePortfolioId` (validated against
  // `userPortfolios`) — not raw `selectedPortfolioId` from the URL, which can belong to a previous user.
  const marketBackedPortfolioId = useMemo(() => {
    if (viewMode !== 'market') {
      return dataPortfolioId || 0;
    }
    if (activePortfolioId != null && Number(activePortfolioId) > 0) {
      return Number(activePortfolioId);
    }
    if (defaultPortfolioId != null && Number(defaultPortfolioId) > 0) {
      return Number(defaultPortfolioId);
    }
    return 0;
  }, [viewMode, dataPortfolioId, activePortfolioId, defaultPortfolioId]);

  /** Tabs for market view: backend merges user-to-market assignments with the semantic catalog (`getActiveMarkets`). */
  const availableCountries = useMemo(() => {
    const activeMarketsObjs = (activeMarketsData || []) as any[];

    const uniqueActiveMarkets: { name: string; display_name: string }[] = [];
    const seenDisplayNames = new Set<string>();

    const selectedMarket = activeMarketsObjs.find(
      (m) =>
        m.name === selectedCountry || m.display_name === selectedCountry
    );
    if (selectedMarket) {
      uniqueActiveMarkets.push(selectedMarket);
      seenDisplayNames.add(selectedMarket.display_name);
    }

    activeMarketsObjs.forEach((m) => {
      if (!seenDisplayNames.has(m.display_name)) {
        uniqueActiveMarkets.push(m);
        seenDisplayNames.add(m.display_name);
      }
    });

    let filteredCountryList = uniqueActiveMarkets;

    // Only admins may see a Global tab; Country Head / others use assigned markets only.
    if (
      isAdmin &&
      !filteredCountryList.some((m) => m.display_name === 'Global')
    ) {
      filteredCountryList.unshift({ name: 'Global', display_name: 'Global' });
    }

    const standardizedList = filteredCountryList.map((m) => ({
      name: m.display_name,
      display_name: m.display_name,
      internal_name: m.name,
    }));

    const finalOrder = standardizedList
      .filter(
        (c) => c.display_name !== 'Global' && c.display_name !== 'Australia'
      )
      .sort((a, b) => a.display_name.localeCompare(b.display_name));

    const result = [];
    const globalMarket = standardizedList.find(
      (m) => m.display_name === 'Global'
    );
    if (globalMarket && isAdmin) {
      result.push(globalMarket);
    }

    const australiaMarket = standardizedList.find(
      (m) => m.display_name === 'Australia'
    );
    if (australiaMarket) result.push(australiaMarket);

    return [...result, ...finalOrder];
  }, [activeMarketsData, selectedCountry, isAdmin]);

  useEffect(() => {
    if (viewMode === 'market' && availableCountries.length > 0) {
      // If the current tab is no longer in the list, reset to the first tab (Global only when present for admins).
      const availableNames = availableCountries.map((m) => (m as any).name);
      const fallback = availableNames[0];
      if (!fallback) return;
      if (selectedCountry && !availableNames.includes(selectedCountry)) {
        setSelectedCountry(fallback);
      } else if (!selectedCountry) {
        setSelectedCountry(fallback);
      }
    }
  }, [viewMode, availableCountries, selectedCountry, setSelectedCountry]);

  const activeCountry =
    selectedCountry || (availableCountries[0] as any)?.name || '';

  const lastUpdated = undefined;

  const handleCloseDeleteModal = () => {
    setDeleteModalOpen(false);
  };

  const { ref: bottomRef, inView: bottomInView } = useInView({
    triggerOnce: true,
    rootMargin: '400px 0px',
  });

  const handleDeletePortfolio = () => {
    // Handle delete portfolio logic here
  };

  const handleTrackedJobCoreSuccess = useCallback(
    async (job: StockIngestionJobProgress) => {
      const rid = job.request_id;
      setTrackedIngestionJobIds((prev) => prev.filter((x) => x !== rid));
      const baseRows = summariesFromIngestionJob(job);
      const modalRows =
        baseRows.length > 0
          ? baseRows
          : [
            {
              ticker: `Request ${rid}`,
              companyName: 'Stock',
              marketName: 'Global',
              status: 'Added' as const,
            },
          ];
      const pid = job.portfolio_id;

      setSuccessModalVariant('full_success');
      setSuccessModalData(modalRows);
      setSuccessModalOpen(true);

      let rows = modalRows;
      if (apiClient) {
        try {
          await flushPortfolioCache(apiClient);
        } catch {
          /* panel may have flushed; continue */
        }
      }

      if (apiClient && pid != null && rows.length > 0) {
        try {
          const res = await getPortfolioStocksDetails(
            apiClient,
            pid,
            profile?.user_id,
            500,
            0,
            undefined,
            false
          );
          const list = (res?.data ?? []) as Array<{
            ticker?: string;
            canonical_ticker?: string | null;
            company_name?: string;
            country_name_display?: string;
            country_name?: string;
          }>;
          rows = enrichAddedStockSummariesFromPortfolioRows(rows, list);
          setSuccessModalData(rows);
        } catch {
          /* keep modal rows from job */
        }
      }
    },
    [apiClient, profile?.user_id]
  );

  const handleTrackedJobCoreFailure = useCallback(
    (job: StockIngestionJobProgress) => {
      const rid = job.request_id;
      setTrackedIngestionJobIds((prev) => prev.filter((x) => x !== rid));
      void queryClient.invalidateQueries({
        queryKey: ['portfolio', 'ingestion-jobs'],
      });
    },
    [queryClient]
  );

  const handleIngestionTriggered = useCallback(
    (
      response: IngestionTriggerResponse,
      existingStocks: AddedStockSummary[] = []
    ) => {
      queryClient.invalidateQueries({
        queryKey: ['portfolio', 'ingestion-jobs'],
      });

      const jobIds = extractIngestionJobIds(response);
      const jobTickers = response.canonical_tickers || response.tickers || [];
      const inProgressStocks: AddedStockSummary[] = jobTickers.map(
        (ticker) => ({
          ticker,
          companyName: 'New Stock',
          marketName: 'Global',
          status: 'Ingesting' as const,
        })
      );

      const finalSummary = [...existingStocks, ...inProgressStocks];

      if (finalSummary.length === 0) {
        return;
      }

      if (jobIds.length > 0) {
        setTrackedIngestionJobIds((prev) => [...new Set([...prev, ...jobIds])]);
        setSuccessModalVariant('ingestion_track');
      } else {
        setSuccessModalVariant('full_success');
      }
      setSuccessModalData(finalSummary);
      setSuccessModalOpen(true);
    },
    [queryClient]
  );

  if (
    profileLoading ||
    (viewMode === 'portfolio' && profile && portfoliosLoading)
  ) {
    return (
      <MuiBox
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <CircularProgress />
      </MuiBox>
    );
  }

  return (
    <CommonContainer paddingBottom={5}>
      <SectionHeader
        title={viewMode === 'market' ? 'Market Stocks' : 'Portfolio Stocks'}
        rightComponent={
          <SectionHeaderComponent
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            countries={availableCountries as any[]}
            selectedCountry={activeCountry}
            onSelectCountry={setSelectedCountry}
            lastUpdated={lastUpdated}
            onIngestionTriggered={handleIngestionTriggered}
            onOpenIngestionJobs={() => setIsJobsPanelOpen(true)}
          />
        }
      />

      <HorizontalNav
        mode={viewMode}
        items={
          (viewMode === 'market'
            ? availableCountries
            : userPortfolios || []) as any[]
        }
        selectedId={
          viewMode === 'market' ? activeCountry : dataPortfolioId || activePortfolioId
        }
        onSelect={(id: string | number) =>
          viewMode === 'market'
            ? setSelectedCountry(id as string)
            : setSelectedPortfolioId(id as number)
        }
        onEdit={(id) => {
          const portfolio = userPortfolios?.find(
            (p: UserPortfolio) => p.portfolio_id === id
          );
          if (portfolio) {
            setPortfolioToEdit(portfolio);
            setEditModalOpen(true);
          }
        }}
        isLoading={portfoliosLoading}
      />

      <PortfolioCardFlex
        viewMode={viewMode}
        portfolioId={dataPortfolioId || 0}
        countryName={activeCountry}
        isLoading={
          viewMode === 'portfolio' ? portfoliosLoading && !dataPortfolioId : false
        }
      />

      <StocksGrid
        viewMode={viewMode}
        selectedCountry={activeCountry}
        activePortfolioId={marketBackedPortfolioId}
        data={undefined}
        title={
          viewMode === 'market'
            ? `${activeCountry} Stocks`
            : activePortfolioName
        }
        onIngestionTriggered={handleIngestionTriggered}
        gridRefreshToken={stocksGridRefreshToken}
        isLoading={false}
        onFiltersChange={setStockFilters}
      />

      <Grid container spacing={2} sx={styles.firstGridContainer}>
        <Grid size={{ xs: 12, md: 8, lg: 6, xl: 6 }} sx={styles.gridItemSmall}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <News
              viewMode={viewMode}
              portfolioId={
                viewMode === 'portfolio' ? dataPortfolioId || 0 : 0
              }
              activeCountry={activeCountry}
              stockFilters={stockFilters}
            />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }} sx={styles.gridItemSmall}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <UpcomingEarnings
              viewMode={viewMode}
              portfolioId={
                viewMode === 'portfolio' ? dataPortfolioId || 0 : 0
              }
              activeCountry={activeCountry}
              stockFilters={stockFilters}
            />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }} sx={styles.gridItemSmall}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <Alerts
              viewMode={viewMode}
              portfolioId={
                viewMode === 'portfolio' ? dataPortfolioId || 0 : 0
              }
              activeCountry={activeCountry}
              stockFilters={stockFilters}
            />
          </Suspense>
        </Grid>
      </Grid>

      <div ref={bottomRef} style={{ minHeight: '800px', width: '100%' }}>
        {bottomInView && (
          <>
            <Grid container spacing={2} sx={styles.secondGridContainer}>
              <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} sx={styles.gridItemLarge}>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <SectorAllocation
                    viewMode={viewMode}
                    portfolioId={marketBackedPortfolioId}
                    activeCountry={activeCountry}
                    userId={profile?.user_id}
                  />
                </Suspense>
              </Grid>
              <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} sx={styles.gridItemLarge}>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <PortfolioValue
                    viewMode={viewMode}
                    portfolioId={marketBackedPortfolioId}
                    activeCountry={activeCountry}
                    userId={profile?.user_id}
                  />
                </Suspense>
              </Grid>
            </Grid>

            <Suspense fallback={<LoadingFallbackComponents />}>
              <PortfolioAnalysis
                viewMode={viewMode}
                portfolioId={viewMode === 'portfolio' ? dataPortfolioId || 0 : 0}
                activeCountry={activeCountry}
              />
            </Suspense>
          </>
        )}
      </div>

      <DeletePortfolioModal
        open={deleteModalOpen}
        onClose={handleCloseDeleteModal}
        onDelete={handleDeletePortfolio}
      />

      <EditPortfolio
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        portfolio={portfolioToEdit}
        isSaving={isUpdatePortfolioPending}
        onSave={(
          id: number,
          name: string,
          stocks: string[],
          catalog_ids?: string[],
          canonical_tickers?: string[],
          metadata?: AddedStockSummary[]
        ) => {
          updatePortfolio(
            {
              id,
              request: {
                name,
                tickers: stocks,
                catalog_ids,
                canonical_tickers,
              },
            },
            {
              onSuccess: (response: any) => {
                setEditModalOpen(false);
                if (handleIngestionTriggered) {
                  handleIngestionTriggered(response, metadata);
                }
              },
            }
          );
        }}
        onIngestionTriggered={handleIngestionTriggered}
      />

      <StockIngestionJobsPanel
        open={isJobsPanelOpen}
        onClose={() => setIsJobsPanelOpen(false)}
        portfolios={userPortfolios || []}
        trackedIngestionJobIds={trackedIngestionJobIds}
        onTrackedJobCoreSuccess={handleTrackedJobCoreSuccess}
        onTrackedJobCoreFailure={handleTrackedJobCoreFailure}
        onAfterCacheFlush={bumpStocksGridRefresh}
      />

      <SuccessSummaryModal
        open={successModalOpen}
        onClose={handleSuccessModalClose}
        stocks={successModalData}
        variant={successModalVariant}
        onOpenIngestionJobs={() => setIsJobsPanelOpen(true)}
      />
    </CommonContainer>
  );
};

export default PortfolioPage;

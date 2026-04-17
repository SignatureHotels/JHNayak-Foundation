import { SectionHeader, LoadingFallbackComponents } from '../../components';
import CommonContainer from '../../components/common-container/CommonContainer';
import { SectionHeaderComponent } from './components/portfolio-header';
import { PortfolioCardFlex } from './components/portfolio-card';
import { lazy, Suspense, useState, useMemo, useEffect, useCallback } from 'react';
import { Grid } from '@mui/material';
import HorizontalNav from './components/horizontal-nav/HorizontalNav';
import { DeletePortfolioModal } from './components/delete-portfolio';
import { usePortfolioPageStyles } from './PortfolioPage.styles';
import EditPortfolio from './components/edit-portfolio/EditPortfolio';
import { usePortfolioStocksDetails, useUserStocksDetails } from '../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useUserPortfolios } from '../../api-hooks/portfolio/useUserPortfolios';
import { useUserMarkets } from '../../api-hooks/users';
import { useUpdatePortfolio } from '../../api-hooks/portfolio/useUpdatePortfolio';
import { useActiveMarkets } from '../../api-hooks/portfolio/useActiveMarkets';
import {
  IngestionTriggerResponse,
  UserPortfolio,
  PortfolioStocksDetails,
} from '@ef-workspace/shared-utility';
import { useProfile } from '../../api-hooks/auth/useAuth';
import { useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { CircularProgress, Box as MuiBox } from '@mui/material';
import { useNavigationSync } from '../../context/NavigationSyncContext';
import { useToast } from '../../providers/ToastProvider';
import { useApiClient } from '../../providers/ApiClientProvider';
import { getUserStocksDetails } from '../../api/portfolio/portfolio';
import StockIngestionJobsPanel from './components/ingestion-jobs/StockIngestionJobsPanel';
import { useSearchParams } from 'react-router';


const StocksGrid = lazy(() => import('./components/stocks-grid/StocksGrid'));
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
  const [portfolioToEdit, setPortfolioToEdit] = useState<UserPortfolio | null>(null);
  const { mutate: updatePortfolio } = useUpdatePortfolio();
  const queryClient = useQueryClient();
  const apiClient = useApiClient();
  const { showToast } = useToast();
  const styles = usePortfolioPageStyles();

  const [searchParams, setSearchParams] = useSearchParams();
  const urlViewMode = searchParams.get('mode') as 'market' | 'portfolio' | null;
  const urlCountry = searchParams.get('country');
  const urlPortfolioId = searchParams.get('portfolioId');

  const localViewMode = localStorage.getItem('ef_portfolio_viewMode') as 'market' | 'portfolio' | null;
  const localCountry = localStorage.getItem('ef_portfolio_country');
  const localPortfolioId = localStorage.getItem('ef_portfolio_portfolioId');

  const { data: profile, isLoading: profileLoading } = useProfile();

  const initialCountry = urlCountry || localCountry || '';
  const initialViewMode = urlViewMode || localViewMode || 'market';
  const initialPortfolioId = urlPortfolioId ? parseInt(urlPortfolioId, 10) : (localPortfolioId ? parseInt(localPortfolioId, 10) : null);

  const [selectedCountry, setSelectedCountryState] = useState<string>(initialCountry);
  const [viewMode, setViewModeState] = useState<'market' | 'portfolio'>(initialViewMode);
  const [selectedPortfolioId, setSelectedPortfolioIdState] = useState<number | null>(initialPortfolioId);

  // Sync URL smoothly on mount if we had local storage but no URL params
  useEffect(() => {
    if (!urlViewMode || (!urlCountry && viewMode === 'market') || (!urlPortfolioId && viewMode === 'portfolio')) {
      setSearchParams(prev => {
        const newParams = new URLSearchParams(prev);
        newParams.set('mode', viewMode);
        if (selectedCountry) newParams.set('country', selectedCountry);
        if (selectedPortfolioId) newParams.set('portfolioId', selectedPortfolioId.toString());
        return newParams;
      }, { replace: true });
    }
  }, []);

  const setViewMode = useCallback((mode: 'market' | 'portfolio') => {
    setViewModeState(mode);
    localStorage.setItem('ef_portfolio_viewMode', mode);
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev);
      newParams.set('mode', mode);
      return newParams;
    });
  }, [setSearchParams]);

  const setSelectedCountry = useCallback((country: string) => {
    setSelectedCountryState(country);
    localStorage.setItem('ef_portfolio_country', country);
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev);
      newParams.set('country', country);
      return newParams;
    });
  }, [setSearchParams]);

  const setSelectedPortfolioId = useCallback((id: number | null) => {
    setSelectedPortfolioIdState(id);
    if (id !== null) {
      localStorage.setItem('ef_portfolio_portfolioId', id.toString());
    } else {
      localStorage.removeItem('ef_portfolio_portfolioId');
    }
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev);
      if (id !== null) {
        newParams.set('portfolioId', id.toString());
      } else {
        newParams.delete('portfolioId');
      }
      return newParams;
    });
  }, [setSearchParams]);

  const { data: userPortfolios, isLoading: portfoliosLoading } = useUserPortfolios(profile?.user_id);
  const { data: activeMarketsData } = useActiveMarkets(profile?.user_id || 0);

  const activePortfolioId = selectedPortfolioId || (userPortfolios?.[0]?.portfolio_id ?? null);

  // Fetch stocks data based on view mode (market = all user stocks, portfolio = single portfolio)
  const portfolioStocksQuery = usePortfolioStocksDetails(activePortfolioId || 0, 50, {
    enabled: viewMode === 'portfolio' && !!activePortfolioId,
    staleTime: 30000,
    placeholderData: keepPreviousData,
  });
  const userStocksQuery = useUserStocksDetails(selectedCountry, 50, {
    enabled: viewMode === 'market',
    staleTime: 30000,
    placeholderData: keepPreviousData,
  });
  const { data: userMarketsData } = useUserMarkets(profile?.user_id || 0);
  const stocksData = useMemo(() => {
    const data = viewMode === 'market' ? userStocksQuery.data : portfolioStocksQuery.data;
    return (
      data?.pages.flatMap(
        (page: any) => page.data
      ) || []
    );
  }, [viewMode, userStocksQuery.data, portfolioStocksQuery.data]);

  const uniqueStocks = useMemo(() => {
    if (!stocksData) return [];
    const uniqueMap = new Map();
    stocksData.forEach((stock: PortfolioStocksDetails) => {
      if (stock.stock_id && !uniqueMap.has(stock.stock_id)) {
        uniqueMap.set(stock.stock_id, stock);
      }
    });
    return Array.from(uniqueMap.values());
  }, [stocksData]);

  const availableCountries = useMemo(() => {
    const userMarkets = userMarketsData?.markets || [];
    const activeMarkets = activeMarketsData || [];

    const hasFullAccess = userMarkets.includes('Global') || userMarkets.length === 0;

    // The list should be the intersection of what the user is allowed to see 
    // AND what they actually have stocks in (except 'Global' which always shows)
    let filteredCountryList: string[] = [];

    if (hasFullAccess) {
      // If user has global access, show ALL active markets
      filteredCountryList = activeMarkets;
    } else {
      // If restricted access, only show active markets that are also in their assigned list
      filteredCountryList = activeMarkets.filter(m => userMarkets.includes(m));
    }

    // Always ensure 'Global' is present
    if (!filteredCountryList.includes('Global')) {
      filteredCountryList.unshift('Global');
    }

    // Sort alphabetically but keep Global and Australia at start
    const finalOrder = filteredCountryList
      .filter(c => c !== 'Global' && c !== 'Australia')
      .sort();

    const result = [];
    if (filteredCountryList.includes('Global')) result.push('Global');
    if (filteredCountryList.includes('Australia')) result.push('Australia');

    return [...result, ...finalOrder];
  }, [userMarketsData, activeMarketsData]);

  // Eager background prefetching for all available markets
  useEffect(() => {
    if (viewMode === 'market' && availableCountries.length > 0 && apiClient) {
      availableCountries.forEach(country => {
        // Skip the one we are already actively viewing
        if (country !== selectedCountry) {
          queryClient.prefetchInfiniteQuery({
            queryKey: ['user', 'stocks-details', 'infinite', country],
            queryFn: () => getUserStocksDetails(apiClient, country, 50, 0),
            initialPageParam: 0,
            staleTime: 60000,
          });
        }
      });
    }
  }, [availableCountries, apiClient, viewMode, queryClient, selectedCountry]);

  useEffect(() => {
    if (viewMode === 'market' && availableCountries.length > 0) {
      // If the current tab (e.g. India) is no longer in the list (e.g. after deleting stocks)
      // reset back to Global or the first available tab
      if (selectedCountry && !availableCountries.includes(selectedCountry)) {
        setSelectedCountry('Global');
      } else if (!selectedCountry) {
        setSelectedCountry(availableCountries[0]);
      }
    }
  }, [viewMode, availableCountries, selectedCountry, setSelectedCountry]);

  const activeCountry = selectedCountry || availableCountries[0] || '';

  const filteredStocks = useMemo(() => {
    if (!uniqueStocks) return [];
    if (viewMode === 'portfolio') return uniqueStocks;
    return uniqueStocks.filter((stock) => {
      if (selectedCountry === 'Global') return true;
      return stock.country_name === selectedCountry;
    });
  }, [uniqueStocks, selectedCountry, viewMode]);

  const { setActiveTicker } = useNavigationSync();

  // 1. Sync the first available stock ticker with navigation context
  useEffect(() => {
    if (filteredStocks && filteredStocks.length > 0) {
      const firstStock = filteredStocks[0];
      if (firstStock.ticker) {
        setActiveTicker(firstStock.ticker);
      }
    }
    // We intentionally DON'T clear it iffilteredStocks is empty/loading 
    // to prevent flickering link destinations during tab switches
  }, [filteredStocks, setActiveTicker]);

  // 2. Clear context only on component unmount (leaving Portfolio Page)
  useEffect(() => {
    return () => setActiveTicker(null);
  }, [setActiveTicker]);

  const lastUpdated = useMemo(() => {
    if (!uniqueStocks || uniqueStocks.length === 0) return undefined;
    const dates = uniqueStocks
      .map((s) => (s.price_date ? new Date(s.price_date).getTime() : 0))
      .filter((t) => t > 0);
    if (dates.length === 0) return undefined;
    return new Date(Math.max(...dates)).toISOString();
  }, [uniqueStocks]);

  const handleCloseDeleteModal = () => {
    setDeleteModalOpen(false);
  };

  const handleDeletePortfolio = () => {
    // Handle delete portfolio logic here
  };

  const handleIngestionTriggered = useCallback(
    (_response: IngestionTriggerResponse) => {
      queryClient.invalidateQueries({ queryKey: ['portfolio', 'ingestion-jobs'] });
      showToast(
        'Stock ingestion has started. You can track progress from Ingestion Jobs.',
        'info'
      );
    },
    [queryClient, showToast]
  );

  if (profileLoading || (profile && portfoliosLoading)) {
    return (
      <MuiBox sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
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
            countries={availableCountries}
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
        items={viewMode === 'market' ? availableCountries : (userPortfolios || [])}
        selectedId={viewMode === 'market' ? activeCountry : activePortfolioId}
        onSelect={(id: string | number) => viewMode === 'market' ? setSelectedCountry(id as string) : setSelectedPortfolioId(id as number)}
        onEdit={(id) => {
          const portfolio = userPortfolios?.find((p: UserPortfolio) => p.portfolio_id === id);
          if (portfolio) {
            setPortfolioToEdit(portfolio);
            setEditModalOpen(true);
          }
        }}
        isLoading={viewMode === 'market' ? userStocksQuery.isLoading : portfoliosLoading}
      />

      <PortfolioCardFlex
        viewMode={viewMode}
        portfolioId={activePortfolioId || 0}
        countryName={activeCountry}
        isLoading={viewMode === 'market' ? userStocksQuery.isLoading : portfolioStocksQuery.isLoading}
      />

      <Suspense fallback={<LoadingFallbackComponents />}>
        <StocksGrid
          viewMode={viewMode}
          selectedCountry={activeCountry}
          activePortfolioId={activePortfolioId || 0}
          data={filteredStocks}
          title={viewMode === 'market' ? `${activeCountry} Stocks` : 'Portfolio Stocks'}
          onIngestionTriggered={handleIngestionTriggered}
          isLoading={viewMode === 'market' ? userStocksQuery.isLoading : portfolioStocksQuery.isLoading}
        />
      </Suspense>

      <Grid container spacing={2} sx={styles.firstGridContainer}>
        <Grid size={{ xs: 12, md: 8, lg: 6, xl: 6 }} sx={styles.gridItemSmall}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <News viewMode={viewMode} portfolioId={viewMode === 'portfolio' ? (activePortfolioId || 0) : 0} activeCountry={activeCountry} />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }} sx={styles.gridItemSmall}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <UpcomingEarnings viewMode={viewMode} portfolioId={viewMode === 'portfolio' ? (activePortfolioId || 0) : 0} activeCountry={activeCountry} />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }} sx={styles.gridItemSmall}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <Alerts viewMode={viewMode} portfolioId={viewMode === 'portfolio' ? (activePortfolioId || 0) : 0} activeCountry={activeCountry} />
          </Suspense>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={styles.secondGridContainer}>
        <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} sx={styles.gridItemLarge}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <SectorAllocation
              viewMode={viewMode}
              portfolioId={viewMode === 'portfolio' ? (activePortfolioId || 0) : 0}
              activeCountry={activeCountry}
            />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} sx={styles.gridItemLarge}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <PortfolioValue
              viewMode={viewMode}
              portfolioId={viewMode === 'portfolio' ? (activePortfolioId || 0) : 0}
              activeCountry={activeCountry}
            />
          </Suspense>
        </Grid>
      </Grid>

      <Suspense fallback={<LoadingFallbackComponents />}>
        <PortfolioAnalysis
          viewMode={viewMode}
          portfolioId={viewMode === 'portfolio' ? (activePortfolioId || 0) : 0}
          activeCountry={activeCountry}
        />
      </Suspense>

      <DeletePortfolioModal
        open={deleteModalOpen}
        onClose={handleCloseDeleteModal}
        onDelete={handleDeletePortfolio}
      />

      <EditPortfolio
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        portfolio={portfolioToEdit}
        onSave={(id: number, name: string, stocks: string[]) => {
          updatePortfolio(
            { id, request: { name, tickers: stocks } },
            {
              onSuccess: () => {
                setEditModalOpen(false);
              }
            }
          );
        }}
        onIngestionTriggered={handleIngestionTriggered}
      />

      <StockIngestionJobsPanel
        open={isJobsPanelOpen}
        onClose={() => setIsJobsPanelOpen(false)}
        portfolios={userPortfolios || []}
      />
    </CommonContainer>
  );
};

export default PortfolioPage;

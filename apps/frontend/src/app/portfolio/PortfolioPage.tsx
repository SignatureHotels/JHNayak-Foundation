import { SectionHeader, LoadingFallbackComponents } from '../../components';
import CommonContainer from '../../components/common-container/CommonContainer';
import { SectionHeaderComponent } from './components/portfolio-header';
import { PortfolioCardFlex } from './components/portfolio-card';
import { lazy, Suspense, useState, useMemo, useEffect } from 'react';
import { Grid } from '@mui/material';
import HorizontalNav from './components/horizontal-nav/HorizontalNav';
import { DeletePortfolioModal } from './components/delete-portfolio';
import { usePortfolioPageStyles } from './PortfolioPage.styles';
import EditPortfolio from './components/edit-portfolio/EditPortfolio';
import { IngestionStatusOverlay } from '../../components/ingestion-status/IngestionStatusOverlay';
import { usePortfolioStocksDetails, useUserStocksDetails } from '../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useUserPortfolios } from '../../api-hooks/portfolio/useUserPortfolios';
import { useUserMarkets, useAvailableMarkets } from '../../api-hooks/users';
import { useUpdatePortfolio } from '../../api-hooks/portfolio/useUpdatePortfolio';
import { UserPortfolio, PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import { useProfile } from '../../api-hooks/auth/useAuth';
import { useQueryClient } from '@tanstack/react-query';
import { CircularProgress, Box as MuiBox } from '@mui/material';
import { useNavigationSync } from '../../context/NavigationSyncContext';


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
  const [portfolioToEdit, setPortfolioToEdit] = useState<UserPortfolio | null>(null);
  const [activeJobId, setActiveJobId] = useState<number | null>(null);
  const { mutate: updatePortfolio } = useUpdatePortfolio();
  const queryClient = useQueryClient();
  const styles = usePortfolioPageStyles();

  const { data: profile, isLoading: profileLoading } = useProfile();
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [viewMode, setViewMode] = useState<'market' | 'portfolio'>('market');
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<number | null>(null);
  const { data: userPortfolios, isLoading: portfoliosLoading } = useUserPortfolios(profile?.user_id);

  const activePortfolioId = selectedPortfolioId || (userPortfolios?.[0]?.portfolio_id ?? null);

  // Fetch stocks data based on view mode (market = all user stocks, portfolio = single portfolio)
  const portfolioStocksQuery = usePortfolioStocksDetails(activePortfolioId || 0, 50, {
    enabled: viewMode === 'portfolio' && !!activePortfolioId,
  });
  const userStocksQuery = useUserStocksDetails(selectedCountry, 50, {
    enabled: viewMode === 'market',
  });
  const { data: userMarketsData } = useUserMarkets(profile?.user_id || 0);
  const { data: availableMarketsData } = useAvailableMarkets();

  const stocksData = useMemo(() => {
    const data = viewMode === 'market' ? userStocksQuery.data : portfolioStocksQuery.data;
    return data?.pages.flatMap((page: any) => page.data) || [];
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
    const allSystemMarkets = availableMarketsData?.markets || [];
    const hasFullAccess = userMarkets.includes('Global') || userMarkets.length === 0;

    const baseMarkets = hasFullAccess ? allSystemMarkets : userMarkets;

    const filteredCountryList = Array.from(new Set(baseMarkets)).filter(Boolean).sort();

    // Ensure Global is first if it exists, then Australia, then others
    const finalOrder = filteredCountryList.filter(c => c !== 'Global' && c !== 'Australia');
    const result = [];
    if (filteredCountryList.includes('Global')) result.push('Global');
    if (filteredCountryList.includes('Australia')) result.push('Australia');

    return [...result, ...finalOrder];
  }, [userMarketsData, availableMarketsData]);

  useEffect(() => {
    if (viewMode === 'market' && availableCountries.length > 0) {
      if (!selectedCountry || !availableCountries.includes(selectedCountry)) {
        setSelectedCountry(availableCountries[0]);
      }
    }
  }, [viewMode, availableCountries, selectedCountry]);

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
            onIngestionTriggered={setActiveJobId}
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
          data={filteredStocks}
          title={viewMode === 'market' ? `${activeCountry} Stocks` : 'Portfolio Stocks'}
          onIngestionTriggered={setActiveJobId}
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
              viewMode="portfolio"
              portfolioId={activePortfolioId || 0}
              activeCountry={activeCountry}
            />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} sx={styles.gridItemLarge}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <PortfolioValue
              viewMode="portfolio"
              portfolioId={activePortfolioId || 0}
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
        onIngestionTriggered={(jobId) => setActiveJobId(jobId)}
      />

      <IngestionStatusOverlay
        jobId={activeJobId}
        onClose={() => setActiveJobId(null)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['portfolio-stocks-details'] });
          queryClient.invalidateQueries({ queryKey: ['user-portfolios'] });
        }}
      />
    </CommonContainer>
  );
};

export default PortfolioPage;

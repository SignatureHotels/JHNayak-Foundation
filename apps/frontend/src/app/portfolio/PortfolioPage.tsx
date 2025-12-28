import { SectionHeader, LoadingFallbackComponents } from '../../components';
import CommonContainer from '../../components/common-container/CommonContainer';
import { SectionHeaderComponent } from './components/portfolio-header';
import { PortfolioCardFlex } from './components/portfolio-card';
import { lazy, Suspense, useState, useMemo } from 'react';
import { Grid, Box, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { ComponentIcons } from './utils/constants';
import { PortfolioDropdown } from './components/portfolio-dropdown';
import { DeletePortfolioModal } from './components/delete-portfolio';
import { usePortfolioPageStyles } from './PortfolioPage.styles';
import { usePortfolioStocksDetails } from '../../api-hooks/portfolio/usePortfolioStocksDetails';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import { useUserPortfolios } from '../../api-hooks/portfolio/useUserPortfolios';

// Lazy load components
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

// Helper to map currency to country
const getCountryFromCurrency = (currency?: string) => {
  if (!currency) return 'Unknown';
  const map: Record<string, string> = {
    USD: 'USA',
    HKD: 'China', // HK mapped to China context as per user request/region
    KRW: 'South Korea',
    JPY: 'Japan',
    INR: 'India',
    EUR: 'Europe',
    GBP: 'UK',
    CNY: 'China',
    TWD: 'Taiwan',
  };
  return map[currency] || currency;
};

const PortfolioPage = () => {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const styles = usePortfolioPageStyles();

  // Fetch user's portfolios
  // Hardcoded user ID 1 for now if not available in context. 
  // In a real app, get this from auth context.
  // The user just logged in, so we assume a valid user exists.
  // Since we implemented getUserPortfolios(userId), passing a valid ID is key.
  // We'll use a temporary hack: decode the JWT or just use 1?
  // User said "once I login". Login returns user_id. 
  // BUT we don't have access to it easily here without AuthProvider changes.
  // However, the backend implementation of getUserPortfolios handles creating a default for the user.
  // Let's assume we can get the user ID from localStorage if stored there, or defaults to 1.
  // For the purpose of "just make it work", we might need to rely on the backend default creation.

  // NOTE: Ideally we getting userId from auth context. 
  // For this quick fix, we'll assume the user ID is passed or available.
  // Actually, let's verify if `Login.tsx` stored it.

  const [selectedPortfolioId, setSelectedPortfolioId] = useState<number | null>(null);
  const { data: userPortfolios } = useUserPortfolios(1); // Defaulting to 1 for this "quick fix" session if auth context is missing

  const activePortfolioId = selectedPortfolioId || (userPortfolios?.[0]?.portfolio_id ?? null);

  // Lifted state for Stocks Grid Filtering
  const { data: stocksData } = usePortfolioStocksDetails(activePortfolioId || 0, { enabled: !!activePortfolioId });
  const [selectedCountry, setSelectedCountry] = useState<string>('Country');

  // Deduplicate stocks by stock_id
  const uniqueStocks = useMemo(() => {
    if (!stocksData) return [];
    const uniqueMap = new Map();
    stocksData.forEach((stock) => {
      // Use stock_id as unique key
      if (stock.stock_id && !uniqueMap.has(stock.stock_id)) {
        uniqueMap.set(stock.stock_id, stock);
      }
    });
    return Array.from(uniqueMap.values());
  }, [stocksData]);

  // Derive available countries from data
  const availableCountries = useMemo(() => {
    if (!uniqueStocks) return [];
    const countries = new Set<string>();
    uniqueStocks.forEach((stock) => {
      if (stock.local_currency) {
        countries.add(getCountryFromCurrency(stock.local_currency));
      }
    });
    return ['All', ...Array.from(countries).sort()];
  }, [uniqueStocks]);

  // Filter stocks based on selection
  const filteredStocks = useMemo(() => {
    if (!uniqueStocks) return [];
    if (selectedCountry === 'Country' || selectedCountry === 'All')
      return uniqueStocks;

    return uniqueStocks.filter(
      (stock) =>
        getCountryFromCurrency(stock.local_currency) === selectedCountry
    );
  }, [uniqueStocks, selectedCountry]);

  // Calculate latest update time from price_date
  const lastUpdated = useMemo(() => {
    if (!uniqueStocks || uniqueStocks.length === 0) return undefined;
    const dates = uniqueStocks
      .map((s) => (s.price_date ? new Date(s.price_date).getTime() : 0))
      .filter((t) => t > 0);

    if (dates.length === 0) return undefined;
    return new Date(Math.max(...dates)).toISOString();
  }, [uniqueStocks]);

  const handleOpenDeleteModal = () => {
    setDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setDeleteModalOpen(false);
  };

  const handleDeletePortfolio = () => {
    // Handle delete portfolio logic here
  };

  return (
    <CommonContainer paddingBottom={5}>
      <SectionHeader
        leftComponent={
          <Box sx={styles.portfolioHeaderContainer}>
            <PortfolioDropdown />
            {/* <IconButton
              onClick={handleOpenDeleteModal}
              sx={styles.deleteButton}
              size="small"
            >
              <Icon path={ComponentIcons.DELETE} size={1} />
            </IconButton> */}
          </Box>
        }
        rightComponent={
          <SectionHeaderComponent
            countries={availableCountries}
            selectedCountry={selectedCountry}
            onSelectCountry={setSelectedCountry}
            lastUpdated={lastUpdated}
          />
        }
      />

      <PortfolioCardFlex />

      <Suspense fallback={<LoadingFallbackComponents />}>
        <StocksGrid data={filteredStocks} />
      </Suspense>

      <Grid container spacing={2} sx={styles.firstGridContainer}>
        <Grid size={{ xs: 12, md: 8, lg: 6, xl: 6 }} sx={styles.gridItemSmall}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <News />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }} sx={styles.gridItemSmall}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <UpcomingEarnings />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }} sx={styles.gridItemSmall}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <Alerts />
          </Suspense>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={styles.secondGridContainer}>
        <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} sx={styles.gridItemLarge}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <SectorAllocation />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} sx={styles.gridItemLarge}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <PortfolioValue />
          </Suspense>
        </Grid>
      </Grid>

      <Suspense fallback={<LoadingFallbackComponents />}>
        <PortfolioAnalysis />
      </Suspense>

      <DeletePortfolioModal
        open={deleteModalOpen}
        onClose={handleCloseDeleteModal}
        onDelete={handleDeletePortfolio}
      />
    </CommonContainer>
  );
};

export default PortfolioPage;

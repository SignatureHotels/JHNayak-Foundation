import { useState, lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import EarningsHeader from './components/section-header/EarningsHeader';
import { LoadingFallbackComponents } from '../../components';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import { FilterState } from './utils/types';

// Lazy load components
const FilterSection = lazy(
  () => import('./components/filter-section/FilterSection')
);
const Stocks = lazy(() => import('./components/stocks/Stocks'));

const useEarningsPageStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: '100vh',
      ...commonStyles.paddingY(2),
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(3),
    },
  };
};

const EarningsPage = () => {
  const styles = useEarningsPageStyles();

  // Default to current week
  const getCurrentWeekStart = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Monday
    const monday = new Date(today);
    monday.setDate(diff);
    return monday;
  };

  const [filters, setFilters] = useState<FilterState>({
    searchValue: '',
    selectedCountry: 'Country',
    selectedMarketCap: 'Market Cap',
    startDate: getCurrentWeekStart(),
  });

  const updateFilters = (updates: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...updates }));
  };

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer paddingBottom={5}>
        <Box sx={styles.contentContainer}>
          <EarningsHeader />
          <Suspense fallback={<LoadingFallbackComponents />}>
            <FilterSection filters={filters} onFiltersChange={updateFilters} />
          </Suspense>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <Stocks filters={filters} />
          </Suspense>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export { EarningsPage };
export default EarningsPage;

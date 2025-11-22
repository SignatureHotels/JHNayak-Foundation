import { useState, lazy, Suspense } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router';
import Icon from '@mdi/react';
import CommonContainer from '../../components/common-container/CommonContainer';
import SectionHeader from '../../components/section-header/SectionHeader';
import { SearchField } from '../../components/search-field';
import { LoadingFallbackComponents } from '../../components';
import { useEarningsPageStyles } from './EarningsPage.styles';
import { ComponentIcons, ComponentLabels } from './utils/constants';
import { themeColors } from '../../theme/palette';
import { FilterState } from './utils/types';

// Lazy load components
const FilterSection = lazy(
  () => import('./components/filter-section/FilterSection')
);
const Stocks = lazy(() => import('./components/stocks/Stocks'));

const EarningsPage = () => {
  const styles = useEarningsPageStyles();
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');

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

  const handleBack = () => {
    navigate(-1);
  };

  const handleSearch = () => {
    // Handle search logic
    console.log('Searching for:', searchValue);
  };

  const leftComponent = (
    <Box sx={styles.leftComponent} onClick={handleBack}>
      <Icon
        path={ComponentIcons.ARROW_LEFT}
        size={1}
        color={themeColors.white}
      />
      <Typography variant="h5" color="whiteText" sx={styles.titleTypography}>
        {ComponentLabels.EARNINGS}
      </Typography>
    </Box>
  );

  const rightComponent = (
    <Box sx={styles.rightComponent}>
      <SearchField
        placeholder={ComponentLabels.SEARCH_STOCK}
        value={searchValue}
        onChange={setSearchValue}
        onRightIconClick={handleSearch}
        leftIcon={ComponentIcons.MAGNIFY}
        rightIcon={ComponentIcons.ARROW_RIGHT}
        leftIconColor={themeColors.white}
        rightIconColor={themeColors.white}
      />
    </Box>
  );

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer paddingBottom={5}>
        <Box sx={styles.contentContainer}>
          <SectionHeader
            leftComponent={leftComponent}
            rightComponent={rightComponent}
          />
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

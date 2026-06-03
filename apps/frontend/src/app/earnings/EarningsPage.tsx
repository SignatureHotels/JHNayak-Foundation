import { useMemo, useState, lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import { format } from 'date-fns';
import CommonContainer from '../../components/common-container/CommonContainer';
import { EarningsHeader } from './components/earnings-header';
import { LoadingFallbackComponents } from '../../components';
import { FilterState } from './utils/types';
import { COMPONENT_LABELS } from './utils/constants';
import { useEarningsPageStyles } from './EarningsPage.styles';
import { useEarningsCalendar } from '../../api-hooks/earnings/useEarningsCalendar';

// Lazy load components
const FilterSection = lazy(
  () => import('./components/filter-section/FilterSection')
);
const Stocks = lazy(() => import('./components/stocks/Stocks'));

type EarningsScope = 'ef' | 'all';

const getWeekStart = (date: Date) => {
  const weekStart = new Date(date);
  const dayOfWeek = weekStart.getDay();
  const diff =
    weekStart.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
  weekStart.setDate(diff);
  weekStart.setHours(0, 0, 0, 0);
  return weekStart;
};

const getWeekEnd = (startDate: Date) => {
  const weekEnd = new Date(startDate);
  weekEnd.setDate(startDate.getDate() + 4);
  weekEnd.setHours(23, 59, 59, 999);
  return weekEnd;
};

const EarningsPage = () => {
  const styles = useEarningsPageStyles();

  const [filters, setFilters] = useState<FilterState>({
    searchValue: '',
    selectedCountry: COMPONENT_LABELS.COUNTRY,
    selectedMarketCap: 'Market Cap',
    startDate: getWeekStart(new Date()),
  });
  const [scope, setScope] = useState<EarningsScope>('ef');

  const weekEnd = useMemo(
    () => getWeekEnd(filters.startDate),
    [filters.startDate]
  );

  const earningsQueryParams = useMemo(
    () => ({
      from: format(filters.startDate, 'yyyy-MM-dd'),
      to: format(weekEnd, 'yyyy-MM-dd'),
      scope,
    }),
    [filters.startDate, scope, weekEnd]
  );

  const {
    data: earningsCalendar = [],
    isLoading,
    error,
  } = useEarningsCalendar(earningsQueryParams);

  const countryOptions = useMemo(() => {
    const countries = earningsCalendar
      .map((item) => item.country_name_display || item.country_name)
      .filter((country): country is string => !!country);

    return Array.from(new Set(countries)).sort((a, b) => a.localeCompare(b));
  }, [earningsCalendar]);

  const updateFilters = (updates: Partial<FilterState>) => {
    const nextStartDate = updates.startDate
      ? getWeekStart(updates.startDate)
      : undefined;

    setFilters((prev) => ({
      ...prev,
      ...updates,
      startDate: nextStartDate ?? prev.startDate,
    }));
  };

  const handleScopeChange = (nextScope: EarningsScope) => {
    setScope(nextScope);
    setFilters((prev) => ({
      ...prev,
      selectedCountry: COMPONENT_LABELS.COUNTRY,
    }));
  };

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer paddingBottom={5}>
        <Box sx={styles.contentContainer}>
          <EarningsHeader scope={scope} onScopeChange={handleScopeChange} />
          <Suspense fallback={<LoadingFallbackComponents />}>
            <FilterSection
              filters={filters}
              countryOptions={countryOptions}
              onFiltersChange={updateFilters}
            />
          </Suspense>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <Stocks
              filters={filters}
              earningsCalendar={earningsCalendar}
              isLoading={isLoading}
              error={error}
              scope={scope}
            />
          </Suspense>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export { EarningsPage };
export default EarningsPage;

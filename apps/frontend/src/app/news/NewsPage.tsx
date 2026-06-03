import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { format, subDays } from 'date-fns';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import {
  usePortfolioStocksDetails,
  useUserStocksDetails,
} from '../../api-hooks/portfolio/usePortfolioStocksDetails';
import { NewsHeader } from './components/news-header';
import { NewsFilters } from './utils/types';
import { useNewsPageStyles } from './NewsPage.styles';

const NewsSection = lazy(() => import('./components/news-section/NewsSection'));
const DEFAULT_PORTFOLIO_ID = 4;

const NewsPage = () => {
  const styles = useNewsPageStyles();
  const today = useMemo(() => new Date(), []);
  const hasAutoSelectedStock = useRef(false);
  const [filters, setFilters] = useState<NewsFilters>({
    stockSearch: '',
    fromDate: format(subDays(today, 30), 'yyyy-MM-dd'),
    toDate: format(today, 'yyyy-MM-dd'),
    newsSearch: '',
  });
  const [selectedStock, setSelectedStock] =
    useState<PortfolioStocksDetails | null>(null);

  const { data: defaultPortfolioStocksQuery } = usePortfolioStocksDetails(
    DEFAULT_PORTFOLIO_ID,
    1000
  );
  const { data: userStocksQuery } = useUserStocksDetails('Global', 1000);

  const stockOptions = useMemo<PortfolioStocksDetails[]>(() => {
    const defaultPortfolioRows =
      (
        defaultPortfolioStocksQuery?.pages as
          | { data?: PortfolioStocksDetails[] }[]
          | undefined
      )?.flatMap((page) => page.data || []) || [];
    const userRows =
      (
        userStocksQuery?.pages as { data?: PortfolioStocksDetails[] }[] | undefined
      )?.flatMap((page) => page.data || []) || [];

    const seen = new Set<number>();
    return [...defaultPortfolioRows, ...userRows].filter((stock) => {
      if (!stock.stock_id || seen.has(stock.stock_id)) return false;
      seen.add(stock.stock_id);
      return true;
    });
  }, [defaultPortfolioStocksQuery, userStocksQuery]);

  useEffect(() => {
    if (hasAutoSelectedStock.current || selectedStock || stockOptions.length === 0) {
      return;
    }
    hasAutoSelectedStock.current = true;
    const firstStock = stockOptions[0];
    setSelectedStock(firstStock);
    setFilters((prev) => ({
      ...prev,
      stockSearch: `${firstStock.ticker} - ${firstStock.company_name}`,
    }));
  }, [selectedStock, stockOptions]);

  const updateFilters = (updates: Partial<NewsFilters>) => {
    setFilters((prev) => ({
      ...prev,
      ...updates,
    }));
  };

  const clearSearchFilters = () => {
    setFilters((prev) => ({
      ...prev,
      stockSearch: selectedStock
        ? `${selectedStock.ticker} - ${selectedStock.company_name}`
        : '',
      newsSearch: '',
    }));
  };

  const handleSelectedStockChange = (stock: PortfolioStocksDetails | null) => {
    setSelectedStock(stock);
    setFilters((prev) => ({
      ...prev,
      stockSearch: stock ? `${stock.ticker} - ${stock.company_name}` : '',
    }));
  };

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer paddingBottom={5}>
        <Box sx={styles.contentContainer}>
          <NewsHeader
            filters={filters}
            stockOptions={stockOptions}
            selectedStock={selectedStock}
            onFiltersChange={updateFilters}
            onSelectedStockChange={handleSelectedStockChange}
            onClear={clearSearchFilters}
          />
          <Suspense fallback={<LoadingFallbackComponents />}>
            <NewsSection filters={filters} selectedStock={selectedStock} />
          </Suspense>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default NewsPage;

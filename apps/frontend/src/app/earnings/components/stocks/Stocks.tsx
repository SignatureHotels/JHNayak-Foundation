import { useMemo, useState, lazy, Suspense } from 'react';
import { Box, Typography } from '@mui/material';
import { LoadingFallbackComponents } from '../../../../components';
import {
  generateEarningsDataForWeek,
  DayData,
  StockCard,
} from '../../mock-data/StockData';
import { FilterState } from '../../utils/types';
import { generateCompanyEarningsData } from '../company-earnings/companyearningsdata';
import { CardLayout } from '../../../../components/card-layout';
import { COMPONENT_LABELS } from '../../utils/constants';
import { useStocksStyles } from './Stocks.styles';

// Lazy load modal
const CompanyEarningModal = lazy(
  () => import('../company-earnings/CompanyEarningModal')
);

interface StocksProps {
  filters: FilterState;
}

interface DayColumnProps {
  dayData: DayData;
  isActive: boolean;
  onStockClick: (stock: StockCard) => void;
}

interface StockCardItemProps {
  stock: StockCard;
  onClick: () => void;
}

const StockCardItem = ({ stock, onClick }: StockCardItemProps) => {
  const styles = useStocksStyles();

  return (
    <CardLayout variant="grey" onClick={onClick} sx={styles.stockCard}>
      <Box sx={styles.statusContainer}>
        <Box sx={styles.statusDot} />
        <Typography variant="caption" sx={styles.statusText}>
          {stock.status}
        </Typography>
      </Box>
      <Box sx={styles.tickerSquareContainer}>
        <Box sx={styles.getTickerSquare(stock.color)}>{stock.ticker}</Box>
      </Box>
      <Typography variant="body2" sx={styles.companyName}>
        {stock.companyName}
      </Typography>
    </CardLayout>
  );
};

const DayColumn = ({ dayData, isActive, onStockClick }: DayColumnProps) => {
  const styles = useStocksStyles();

  return (
    <Box sx={styles.dayColumn}>
      <Box sx={styles.dayHeader}>
        <Typography variant="body2" sx={styles.dayLabel}>
          {dayData.day}
        </Typography>
        <Box sx={styles.dateLabelContainer}>
          <Typography
            variant="body1"
            sx={isActive ? styles.dateLabelActive : styles.dateLabel}
          >
            {dayData.date}
          </Typography>
        </Box>
        <Box sx={styles.dateSeparator} />
      </Box>
      <Box sx={styles.stocksGrid}>
        {dayData.stocks.length > 0 ? (
          dayData.stocks.map((stock) => (
            <StockCardItem
              key={stock.id}
              stock={stock}
              onClick={() => onStockClick(stock)}
            />
          ))
        ) : (
          <Box sx={styles.emptyState}>
            <Typography variant="body2" sx={styles.emptyStateText}>
              {COMPONENT_LABELS.NO_STOCKS_FOUND}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

const Stocks = ({ filters }: StocksProps) => {
  const styles = useStocksStyles();
  const [selectedStock, setSelectedStock] = useState<StockCard | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Generate earnings data for the selected week
  const weekData = useMemo(() => {
    return generateEarningsDataForWeek(filters.startDate);
  }, [filters.startDate]);

  // Filter stocks based on search, country, and market cap
  const filteredWeekData = useMemo(() => {
    return weekData.map((dayData: DayData) => {
      let filteredStocks = dayData.stocks;

      // Filter by search
      if (filters.searchValue.trim()) {
        const searchLower = filters.searchValue.toLowerCase();
        filteredStocks = filteredStocks.filter(
          (stock: StockCard) =>
            stock.ticker.toLowerCase().includes(searchLower) ||
            stock.companyName.toLowerCase().includes(searchLower)
        );
      }

      // Filter by country
      if (filters.selectedCountry !== COMPONENT_LABELS.COUNTRY) {
        filteredStocks = filteredStocks.filter(
          (stock: StockCard) => stock.country === filters.selectedCountry
        );
      }

      // Filter by market cap
      if (
        filters.selectedMarketCap !== COMPONENT_LABELS.MARKET_CAP &&
        filters.selectedMarketCap !== COMPONENT_LABELS.ALL
      ) {
        filteredStocks = filteredStocks.filter(
          (stock: StockCard) => stock.marketCap === filters.selectedMarketCap
        );
      }

      return {
        ...dayData,
        stocks: filteredStocks,
      };
    });
  }, [
    weekData,
    filters.searchValue,
    filters.selectedCountry,
    filters.selectedMarketCap,
  ]);

  // Get current date to highlight today (only if in the selected week)
  const currentDate = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekStart = new Date(filters.startDate);
    const dayOfWeek = weekStart.getDay();
    const diff = weekStart.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    weekStart.setDate(diff);
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    if (today >= weekStart && today <= weekEnd) {
      return today.getDate();
    }
    return null;
  }, [filters.startDate]);

  const handleStockClick = (stock: StockCard) => {
    setSelectedStock(stock);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedStock(null);
  };

  return (
    <>
      <Box sx={styles.container}>
        <Box sx={styles.weekContainer}>
          {filteredWeekData.map((dayData: DayData) => {
            const isActive =
              currentDate !== null && dayData.date === currentDate;

            return (
              <DayColumn
                key={`${dayData.date}-${dayData.day}`}
                dayData={dayData}
                isActive={isActive}
                onStockClick={handleStockClick}
              />
            );
          })}
        </Box>
      </Box>

      {selectedStock && modalOpen && (
        <Suspense fallback={<LoadingFallbackComponents />}>
          <CompanyEarningModal
            open={modalOpen}
            onClose={handleCloseModal}
            earningsData={generateCompanyEarningsData(selectedStock)}
          />
        </Suspense>
      )}
    </>
  );
};

export default Stocks;

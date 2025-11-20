import { useMemo, useState, lazy, Suspense } from 'react';
import { Box, Typography, useTheme, CircularProgress } from '@mui/material';
import {
  generateEarningsDataForWeek,
  DayData,
  StockCard,
} from '../../mock-data/StockData';
import { FilterState } from '../../utils/types';
import { generateCompanyEarningsData } from '../company-earnings/CompanyEarningsData';
import { CardLayout } from '../../../../components/card-layout';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { ComponentColors, ComponentLabels } from '../../utils/constants';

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

const useStocksStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      marginTop: 0,
    },
    weekContainer: {
      display: 'flex',
      gap: theme.spacing(3),
      width: '100%',
      overflowX: 'auto',
    },
    dayColumn: {
      flex: 1,
      minWidth: '200px',
      ...commonStyles.flexColumnGap(1),
    },
    dayHeader: {
      ...commonStyles.flexColumnGap(0.5),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1.5),
    },
    dayLabel: {
      color: themeColors.white,
      fontWeight: 600,
      fontSize: '14px',
    },
    dateLabel: {
      color: themeColors.white,
      fontSize: '18px',
      fontWeight: 600,
    },
    dateLabelActive: {
      color: themeColors.white,
      fontSize: '18px',
      fontWeight: 600,
      width: theme.spacing(5),
      height: theme.spacing(5),
      borderRadius: '50%',
      display: 'flex',
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      backgroundColor: 'rgba(79, 195, 247, 0.2)',
      border: `2px solid rgba(79, 195, 247, 0.5)`,
    },
    dateSeparator: {
      width: '100%',
      height: '1px',
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      ...commonStyles.mt(1),
    },
    stocksGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: theme.spacing(1),
      minHeight: '400px',
    },
    tickerSquareContainer: {
      display: 'flex',
      justifyContent: 'center',
      ...commonStyles.flexAlignCenter,
      marginBottom: theme.spacing(0.25),
      width: '100%',
    },
    statusContainer: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      marginBottom: theme.spacing(0.25),
    },
    statusDot: {
      width: theme.spacing(0.75),
      height: theme.spacing(0.75),
      borderRadius: '50%',
      backgroundColor: themeColors.lightBlue,
    },
    statusText: {
      color: themeColors.white,
      fontSize: '10px',
      fontWeight: 400,
      opacity: 0.9,
    },
    tickerSquare: {
      width: theme.spacing(5.5),
      height: theme.spacing(5.5),
      borderRadius: theme.spacing(0.75),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 700,
      fontSize: '14px',
      color: '#FFFFFF',
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.2)',
    },
    companyName: {
      color: themeColors.white,
      fontSize: '11px',
      fontWeight: 400,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      textAlign: 'center',
      opacity: 0.9,
      lineHeight: 1.2,
    },
    stockCard: {
      backgroundColor: themeColors.grey2,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      minHeight: '80px',
      padding: theme.spacing(1),
      borderRadius: theme.spacing(1),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(0.75),
      boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.2)',
      '&:hover': {
        border: `1px solid ${ComponentColors.BORDER_HOVER}`,
        transform: 'translateY(-2px)',
        boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.3)',
      },
    },
    emptyState: {
      gridColumn: '1 / -1',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing(3),
      minHeight: '100px',
    },
    emptyStateText: {
      color: themeColors.textSecondary,
      fontSize: '14px',
    },
  };
};

const StockCardItem = ({ stock, onClick }: StockCardItemProps) => {
  const styles = useStocksStyles();

  return (
    <CardLayout variant="grey" onClick={onClick} sx={styles.stockCard}>
      <Box sx={styles.statusContainer}>
        <Box sx={styles.statusDot} />
        <Typography variant="caption" color="whiteText" sx={styles.statusText}>
          {stock.status}
        </Typography>
      </Box>
      <Box sx={styles.tickerSquareContainer}>
        <Box
          sx={{
            ...styles.tickerSquare,
            backgroundColor: stock.color,
          }}
        >
          {stock.ticker}
        </Box>
      </Box>
      <Typography variant="body2" color="whiteText" sx={styles.companyName}>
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
        <Typography variant="body2" color="whiteText" sx={styles.dayLabel}>
          {dayData.day}
        </Typography>
        <Box sx={isActive ? styles.dateLabelActive : {}}>
          <Typography
            variant="body1"
            color="whiteText"
            sx={isActive ? {} : styles.dateLabel}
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
            <Typography
              variant="body2"
              color="textSecondary"
              sx={styles.emptyStateText}
            >
              {ComponentLabels.NO_STOCKS_FOUND}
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
      if (filters.selectedCountry !== ComponentLabels.COUNTRY) {
        filteredStocks = filteredStocks.filter(
          (stock: StockCard) => stock.country === filters.selectedCountry
        );
      }

      // Filter by market cap
      if (
        filters.selectedMarketCap !== ComponentLabels.MARKET_CAP &&
        filters.selectedMarketCap !== ComponentLabels.ALL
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
        <Suspense
          fallback={
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '200px',
              }}
            >
              <CircularProgress />
            </Box>
          }
        >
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

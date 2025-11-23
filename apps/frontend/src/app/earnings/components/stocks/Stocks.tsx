import { useMemo, useState, lazy, Suspense } from 'react';
import { Box, Typography, useTheme, alpha } from '@mui/material';
import { LoadingFallbackComponents } from '../../../../components';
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
import { COMPONENT_COLORS, COMPONENT_LABELS } from '../../utils/constants';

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
      ...commonStyles.mt(0),
    },
    weekContainer: {
      ...commonStyles.flexRowGap(3),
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
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight,
    },
    dateLabel: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight,
    },
    dateLabelActive: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight,
      width: theme.spacing(5),
      height: theme.spacing(5),
      borderRadius: '50%', // Circle - acceptable
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      backgroundColor: alpha(themeColors.lightBlue, 0.2),
      border: `2px solid ${alpha(themeColors.lightBlue, 0.5)}`,
    },
    dateSeparator: {
      width: '100%',
      height: '1px',
      backgroundColor: alpha(themeColors.white, 0.1),
      ...commonStyles.mt(1),
    },
    stocksGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: theme.spacing(1), // Grid gap - acceptable as theme.spacing
      minHeight: '400px',
    },
    tickerSquareContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.mb(0.25),
      width: '100%',
    },
    statusContainer: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(0.25),
    },
    statusDot: {
      width: theme.spacing(0.75),
      height: theme.spacing(0.75),
      borderRadius: '50%',
      backgroundColor: themeColors.lightBlue,
    },
    statusText: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
      opacity: 0.9,
    },
    tickerSquare: (backgroundColor: string) => ({
      width: theme.spacing(5.5),
      height: theme.spacing(5.5),
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      fontWeight: theme.typography.h6.fontWeight || 700,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      color: themeColors.white,
      backgroundColor,
      boxShadow: `0px 2px 4px ${alpha(themeColors.black, 0.2)}`,
    }),
    companyName: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      textAlign: 'center',
      opacity: 0.9,
      lineHeight: 1.2,
    },
    stockCard: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      minHeight: '80px',
      ...commonStyles.padding(1),
      ...commonStyles.borderRadius(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0.75),
      boxShadow: `0px 2px 4px ${alpha(themeColors.black, 0.2)}`,
      '&:hover': {
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
        transform: 'translateY(-2px)',
        boxShadow: `0px 4px 12px ${alpha(themeColors.black, 0.3)}`,
      },
    },
    emptyState: {
      gridColumn: '1 / -1',
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center', // Grid item alignment - acceptable
      ...commonStyles.padding(3),
      minHeight: '100px',
    },
    emptyStateText: {
      color: themeColors.textSecondary,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
  };
};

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
        <Box sx={styles.tickerSquare(stock.color)}>
          {stock.ticker}
        </Box>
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
        <Box sx={isActive ? styles.dateLabelActive : {}}>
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
            <Typography
              variant="body2"
              sx={styles.emptyStateText}
            >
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
        <Suspense
          fallback={<LoadingFallbackComponents />}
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

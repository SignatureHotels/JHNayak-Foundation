import { KeyboardEvent, useEffect, useMemo, useState } from 'react';
import { Box, Button, Tooltip, Typography } from '@mui/material';
import { format } from 'date-fns';
import { useNavigate } from 'react-router';
import { EarningsCalendarItem } from '@ef-workspace/shared-utility';
import { FilterState } from '../../utils/types';
import { CardLayout } from '../../../../components/card-layout';
import { COMPONENT_LABELS } from '../../utils/constants';
import { formatCurrencyCompact, formatCurrency } from '../../../../utils';
import { useStocksStyles } from './Stocks.styles';

interface StocksProps {
  filters: FilterState;
  earningsCalendar: EarningsCalendarItem[];
  isLoading: boolean;
  error?: Error | null;
  scope: 'ef' | 'all';
}

interface DayColumnProps {
  dayData: DayData;
  isActive: boolean;
  scope: 'ef' | 'all';
}

interface DayData {
  date: number;
  dateKey: string;
  day: string;
  earnings: EarningsCalendarItem[];
  totalEarnings: number;
}

interface EarningsCardItemProps {
  item: EarningsCalendarItem;
  scope: 'ef' | 'all';
}

const colorPalette = [
  '#4FC3F7',
  '#0FEDBE',
  '#F63C6B',
  '#FFB900',
  '#9C27B0',
  '#FE9A00',
  '#2B7FFF',
  '#00BC7D',
];

const ALL_STOCKS_PER_DAY_PAGE_SIZE = 20;

const getTickerColor = (symbol: string) => {
  const hash = symbol
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colorPalette[hash % colorPalette.length];
};

const formatMetricValue = (value: number | null, type: 'eps' | 'revenue') => {
  if (value === null) {
    return '--';
  }

  return type === 'eps'
    ? formatCurrency(value, 2)
    : formatCurrencyCompact(value, 1, false, true);
};

const EarningsCardItem = ({ item, scope }: EarningsCardItemProps) => {
  const styles = useStocksStyles();
  const navigate = useNavigate();
  const [showLogo, setShowLogo] = useState(Boolean(item.logo_url));
  const canNavigateToTranscript = scope === 'ef';
  const tickerLabel = item.ticker.slice(0, 4).toUpperCase();
  const epsIsActual = item.epsActual !== null;
  const revenueIsActual = item.revenueActual !== null;
  const epsValue = formatMetricValue(
    epsIsActual ? item.epsActual : item.epsEstimated,
    'eps'
  );
  const revenueValue = formatMetricValue(
    revenueIsActual ? item.revenueActual : item.revenueEstimated,
    'revenue'
  );
  const country = item.country_name_display || item.country_name || '--';
  const tooltipContent = (
    <Box sx={styles.tooltipContent}>
      <Typography variant="body2" sx={styles.tooltipTitle}>
        {item.company_name}
      </Typography>
      <Typography variant="caption" sx={styles.tooltipText}>
        Ticker: {item.ticker}
      </Typography>
      {item.symbol !== item.ticker && (
        <Typography variant="caption" sx={styles.tooltipText}>
          FMP symbol: {item.symbol}
        </Typography>
      )}
      <Typography variant="caption" sx={styles.tooltipText}>
        EPS {epsIsActual ? 'actual' : 'est'} {epsValue}
      </Typography>
      <Typography variant="caption" sx={styles.tooltipText}>
        REV {revenueIsActual ? 'actual' : 'est'} {revenueValue}
      </Typography>
      <Typography variant="caption" sx={styles.tooltipText}>
        Country: {country}
      </Typography>
      {item.lastUpdated && (
        <Typography variant="caption" sx={styles.tooltipText}>
          Updated: {item.lastUpdated}
        </Typography>
      )}
    </Box>
  );
  const navigateToTranscript = () => {
    if (!canNavigateToTranscript) {
      return;
    }

    navigate(
      `/stock-analysis/transcripts?ticker=${encodeURIComponent(item.ticker)}`
    );
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!canNavigateToTranscript) {
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      navigateToTranscript();
    }
  };

  return (
    <Tooltip
      title={tooltipContent}
      arrow
      placement="top"
      slotProps={{
        tooltip: {
          sx: styles.tooltip,
        },
        arrow: {
          sx: styles.tooltipArrow,
        },
      }}
    >
      <Box
        sx={{
          ...styles.stockCardWrapper,
          ...(canNavigateToTranscript ? styles.clickableStockCardWrapper : {}),
        }}
        onClick={navigateToTranscript}
        onKeyDown={handleKeyDown}
        role={canNavigateToTranscript ? 'button' : undefined}
        tabIndex={canNavigateToTranscript ? 0 : undefined}
      >
        <CardLayout variant="grey" sx={styles.stockCard}>
          <Box sx={styles.tickerSquareContainer}>
            {showLogo && item.logo_url ? (
              <Box sx={styles.logoPanel}>
                <Box
                  component="img"
                  src={item.logo_url}
                  alt={`${item.ticker} logo`}
                  sx={styles.tickerLogo}
                  onError={() => setShowLogo(false)}
                />
              </Box>
            ) : (
              <Box sx={styles.getTickerSquare(getTickerColor(item.ticker))}>
                {tickerLabel}
              </Box>
            )}
          </Box>
          <Typography variant="body2" sx={styles.companyName}>
            {item.ticker}
          </Typography>
        </CardLayout>
      </Box>
    </Tooltip>
  );
};

const DayColumn = ({ dayData, isActive, scope }: DayColumnProps) => {
  const styles = useStocksStyles();

  return (
    <Box sx={styles.dayColumn}>
      <Box sx={styles.dayHeader}>
        <Typography variant="body2" sx={styles.dayLabel}>
          {dayData.day}
        </Typography>
        <Box sx={styles.dateLabelContainer}>
          <Typography
            variant="h5"
            sx={isActive ? styles.dateLabelActive : styles.dateLabel}
          >
            {dayData.date}
          </Typography>
        </Box>
        <Box sx={styles.dateSeparator} />
      </Box>
      {dayData.earnings.length > 0 ? (
        <Box sx={styles.daySections}>
          <Box sx={styles.statusSection}>
            <Box sx={styles.sectionHeader}>
              <Box sx={styles.sectionAccent} />
              <Typography variant="caption" sx={styles.sectionTitle}>
                Earnings
              </Typography>
            </Box>
            <Box sx={styles.stocksGrid}>
              {dayData.earnings.map((item) => (
                <EarningsCardItem
                  key={`${item.symbol}-${item.date}`}
                  item={item}
                  scope={scope}
                />
              ))}
            </Box>
          </Box>
        </Box>
      ) : (
        <Box sx={styles.stocksGrid}>
          <Box sx={styles.emptyState}>
            <Typography variant="body2" sx={styles.emptyStateText}>
              {COMPONENT_LABELS.NO_STOCKS_FOUND}
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
};

const Stocks = ({
  filters,
  earningsCalendar,
  isLoading,
  error,
  scope,
}: StocksProps) => {
  const styles = useStocksStyles();
  const [page, setPage] = useState(1);

  const filteredEarnings = useMemo(() => {
    const searchLower = filters.searchValue.trim().toLowerCase();
    let filteredEarnings = searchLower
      ? earningsCalendar.filter(
        (item) =>
          item.symbol.toLowerCase().includes(searchLower) ||
          item.ticker.toLowerCase().includes(searchLower) ||
          item.company_name.toLowerCase().includes(searchLower)
      )
      : earningsCalendar;

    if (filters.selectedCountry !== COMPONENT_LABELS.COUNTRY) {
      filteredEarnings = filteredEarnings.filter((item) => {
        const country = item.country_name_display || item.country_name;
        return country === filters.selectedCountry;
      });
    }

    return [...filteredEarnings].sort((a, b) => {
      if (a.date !== b.date) {
        return a.date.localeCompare(b.date);
      }

      return a.symbol.localeCompare(b.symbol);
    });
  }, [earningsCalendar, filters.searchValue, filters.selectedCountry, scope]);

  useEffect(() => {
    setPage(1);
  }, [filters.searchValue, filters.selectedCountry, filters.startDate, scope]);

  const weekData = useMemo(() => {
    const earningsByDate = filteredEarnings.reduce<
      Record<string, EarningsCalendarItem[]>
    >((acc, item) => {
      if (!item.date) {
        return acc;
      }
      acc[item.date] = acc[item.date] || [];
      acc[item.date].push(item);
      return acc;
    }, {});

    return Array.from({ length: 5 }, (_, index) => {
      const currentDate = new Date(filters.startDate);
      currentDate.setDate(filters.startDate.getDate() + index);
      const dateKey = format(currentDate, 'yyyy-MM-dd');
      const earnings = (earningsByDate[dateKey] || []).sort((a, b) =>
        a.symbol.localeCompare(b.symbol)
      );
      const pagedDayEarnings =
        scope === 'all'
          ? earnings.slice(
            (page - 1) * ALL_STOCKS_PER_DAY_PAGE_SIZE,
            page * ALL_STOCKS_PER_DAY_PAGE_SIZE
          )
          : earnings;

      return {
        date: currentDate.getDate(),
        dateKey,
        day: format(currentDate, 'EEE'),
        earnings: pagedDayEarnings,
        totalEarnings: earnings.length,
      };
    });
  }, [filteredEarnings, filters.startDate, page, scope]);

  const totalPages = useMemo(() => {
    if (scope !== 'all') {
      return 1;
    }

    const maxDayCount = weekData.reduce(
      (maxCount, dayData) => Math.max(maxCount, dayData.totalEarnings),
      0
    );

    return Math.max(
      1,
      Math.ceil(maxDayCount / ALL_STOCKS_PER_DAY_PAGE_SIZE)
    );
  }, [scope, weekData]);

  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, totalPages));
  }, [totalPages]);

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

  if (isLoading) {
    return (
      <Box sx={styles.stateContainer}>
        <Typography variant="body2" sx={styles.emptyStateText}>
          Loading earnings calendar...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={styles.stateContainer}>
        <Typography variant="body2" sx={styles.emptyStateText}>
          Unable to load earnings calendar
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={styles.container}>
      <Box sx={styles.weekContainer}>
        {weekData.map((dayData: DayData) => {
          const isActive = currentDate !== null && dayData.date === currentDate;

          return (
            <DayColumn
              key={`${dayData.dateKey}-${dayData.day}`}
              dayData={dayData}
              isActive={isActive}
              scope={scope}
            />
          );
        })}
      </Box>
      {scope === 'all' && totalPages > 1 && (
        <Box sx={styles.paginationContainer}>
          <Button
            variant="outlined"
            size="small"
            sx={styles.paginationButton}
            disabled={page <= 1}
            onClick={() => setPage((currentPage) => currentPage - 1)}
          >
            Previous
          </Button>
          <Typography variant="body2" sx={styles.paginationText}>
            Page {Math.min(page, totalPages)} of {totalPages} ·{' '}
            {filteredEarnings.length} stocks · {ALL_STOCKS_PER_DAY_PAGE_SIZE}/day
          </Typography>
          <Button
            variant="outlined"
            size="small"
            sx={styles.paginationButton}
            disabled={page >= totalPages}
            onClick={() => setPage((currentPage) => currentPage + 1)}
          >
            Next
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default Stocks;

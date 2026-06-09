import { useEffect, useMemo, useState } from 'react';
import { Box, MenuItem, Select, Typography } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import {
  calculateIntradayChange,
  formatCurrency,
  formatCurrencyCompact,
  resolveStockPriceDisplay,
} from '../../../../utils';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useStockChartMetadata } from '../../../../api-hooks/insights/useStockChartMetadata';
import { useRealtimePrices } from '../../../../api-hooks/insights/useRealtimePrices';
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { useAfterMarketData } from '../../../../api-hooks/insights/useAfterMarketData';
import {
  INTRADAY_LIVE_REFETCH_MS,
  INTRADAY_LIVE_STALE_TIME_MS,
  shouldPollIntradayForInsights,
} from '../../../portfolio/utils/equityMarketSession';
import {
  TIME_PERIOD_OPTIONS,
  TimePeriodValue,
} from '../../utils/constants';
import { TechnicalIndicatorColorMode } from '../../utils/colorMode';
import { useStockValuesStyles } from './StockValues.styles';
import {
  useTechnicalIndicatorPriceHigh24h,
  useTechnicalIndicatorProfile,
} from './useTechnicalIndicatorProfile';

const formatCompactNumber = (value: number | null | undefined) => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '--';
  }

  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value);
};

type StockValuesProps = {
  colorMode: TechnicalIndicatorColorMode;
  selectedPeriod: TimePeriodValue;
  onPeriodChange: (period: TimePeriodValue) => void;
};

const StockValues = ({
  colorMode,
  selectedPeriod,
  onPeriodChange,
}: StockValuesProps) => {
  const styles = useStockValuesStyles(colorMode);
  const { ticker, stockId, stockData } = useStockFromTicker();
  const effectiveTicker =
    ticker || stockData?.canonical_ticker || stockData?.ticker || '';
  const { data: chartMeta } = useStockChartMetadata(
    effectiveTicker,
    !!effectiveTicker
  );
  const stockSymbol = chartMeta?.stock_ticker;
  const profileSymbol = stockSymbol || effectiveTicker;
  const { data: profileData } = useTechnicalIndicatorProfile(
    profileSymbol,
    !!profileSymbol
  );
  const { data: priceHigh24hData } = useTechnicalIndicatorPriceHigh24h(
    stockId,
    !!stockId
  );
  const { data: afterMarketData } = useAfterMarketData(stockId, !!stockId);
  const [sessionClock, setSessionClock] = useState(0);

  useEffect(() => {
    const id = window.setInterval(
      () => setSessionClock((value) => value + 1),
      60_000
    );
    return () => window.clearInterval(id);
  }, []);

  const pollIntraday = useMemo(() => {
    void sessionClock;
    return shouldPollIntradayForInsights(
      stockData?.country_name_display || stockData?.country_name
    );
  }, [
    sessionClock,
    stockData?.country_name_display,
    stockData?.country_name,
  ]);

  const { data: realtimeBySymbol } = useRealtimePrices(
    stockSymbol ? [stockSymbol] : [],
    !!stockSymbol,
    {
      refetchInterval: pollIntraday ? INTRADAY_LIVE_REFETCH_MS : false,
      refetchIntervalInBackground: false,
      staleTime: pollIntraday ? INTRADAY_LIVE_STALE_TIME_MS : 60_000,
    }
  );

  const { data: eodBySymbol = {} } = useHistoricalPriceEod(
    stockSymbol ? [stockSymbol] : [],
    7,
    !!stockSymbol
  );

  const mostRecentAfterMarket = useMemo(() => {
    if (!afterMarketData || afterMarketData.length === 0) return undefined;

    return [...afterMarketData]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .pop();
  }, [afterMarketData]);

  const {
    currentPrice: calculatedPrice,
    priceChange: calculatedChangeValue,
    percentChange: calculatedChangePct,
    status: calcStatus,
  } = useMemo(
    () =>
      calculateIntradayChange(
        realtimeBySymbol?.[stockSymbol || ''],
        eodBySymbol[stockSymbol || '']
      ),
    [realtimeBySymbol, eodBySymbol, stockSymbol]
  );

  const hasLiveIntraday = pollIntraday && calcStatus === 'ok';
  const liveHigh24h = useMemo(() => {
    const liveRows = realtimeBySymbol?.[stockSymbol || ''];
    if (!Array.isArray(liveRows) || liveRows.length === 0) {
      return null;
    }

    const highValues = liveRows
      .map((row) => Number(row.high))
      .filter((value) => Number.isFinite(value));

    if (highValues.length === 0) {
      return null;
    }

    return Math.max(...highValues);
  }, [realtimeBySymbol, stockSymbol]);

  const stockPriceDisplay = useMemo(
    () =>
      resolveStockPriceDisplay({
        price: stockData?.last_price_local_curr,
        yfinanceClosingPrice: stockData?.yfinance_closing_price,
        dayPriceChangePct: stockData?.day_price_change_pct,
        yfinanceChangePct: stockData?.yfinance_close_price_change_pct,
        dayPriceChange: stockData?.day_price_change_local_curr,
        yfinancePriceChange: stockData?.yfinance_close_price_change,
        livePrice: calculatedPrice,
        liveChangePct: calculatedChangePct,
        liveChangeValue: calculatedChangeValue,
        afterMarketPrice: mostRecentAfterMarket?.off_market_price,
        hasLiveIntraday,
      }),
    [
      calculatedChangePct,
      calculatedChangeValue,
      calculatedPrice,
      hasLiveIntraday,
      mostRecentAfterMarket?.off_market_price,
      stockData,
    ]
  );

  const displayCurrency = stockData?.local_currency || chartMeta?.local_currency;
  const profileCurrency = profileData?.currency || displayCurrency;
  const high24hPrice =
    hasLiveIntraday && liveHigh24h !== null
      ? liveHigh24h
      : priceHigh24hData?.highPrice;
  const isNegativeChange = stockPriceDisplay.displayChangeValue < 0;
  const isPositiveChange = stockPriceDisplay.displayChangeValue > 0;
  const changeColor = isPositiveChange
    ? '#4CAF50'
    : isNegativeChange
      ? '#FF5252'
      : '#FFFFFF';
  const changeSign = stockPriceDisplay.displayChangeValue > 0 ? '+' : '';
  const changeValue = `${changeSign}${formatCurrency(
    stockPriceDisplay.displayChangeValue,
    stockPriceDisplay.changeDecimals,
    displayCurrency
  )}`;
  const changePct = `${changeSign}${Math.abs(
    stockPriceDisplay.displayChangePct
  ).toFixed(stockPriceDisplay.percentDecimals)}%`;

  const metrics = [
    {
      label: 'Price',
      value: formatCurrency(
        stockPriceDisplay.displayPrice,
        stockPriceDisplay.priceDecimals,
        displayCurrency
      ),
    },
    {
      label: '24H Change',
      value: `${changeValue} (${changePct})`,
      color: changeColor,
    },
    {
      label: '24H High',
      value:
        high24hPrice !== null && high24hPrice !== undefined
          ? formatCurrency(
            high24hPrice,
            stockPriceDisplay.priceDecimals,
            displayCurrency
          )
          : '--',
    },
    {
      label: 'Volume',
      value: formatCompactNumber(profileData?.volume ?? stockData?.volume),
    },
    {
      label: 'Market Cap',
      value:
        profileData?.marketCap !== null && profileData?.marketCap !== undefined
          ? formatCurrencyCompact(
            profileData.marketCap,
            2,
            true,
            true,
            profileCurrency
          )
          : '--',
    },
  ];

  const handlePeriodChange = (event: SelectChangeEvent) => {
    onPeriodChange(event.target.value as TimePeriodValue);
  };

  const selectedPeriodLabel =
    TIME_PERIOD_OPTIONS.find((option) => option.value === selectedPeriod)
      ?.label ?? TIME_PERIOD_OPTIONS[0].label;

  return (
    <Box sx={styles.container}>
      <Box sx={styles.metricsWrapper}>
        {metrics.map((metric) => (
          <Box key={metric.label} sx={styles.metricItem}>
            <Typography variant="body2" sx={styles.metricLabel}>
              {metric.label}
            </Typography>
            <Typography variant="h5" sx={styles.metricValue(metric.color)}>
              {metric.value}
            </Typography>
          </Box>
        ))}
      </Box>

      <Box sx={styles.selectWrapper}>
        <Select
          value={selectedPeriod}
          onChange={handlePeriodChange}
          displayEmpty
          renderValue={() => selectedPeriodLabel}
          sx={styles.select}
          MenuProps={{
            PaperProps: {
              sx: {
                mt: 1,
              },
            },
          }}
        >
          {TIME_PERIOD_OPTIONS.map((option) => (
            <MenuItem
              key={option.value}
              value={option.value}
              sx={styles.menuItem}
            >
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </Box>
    </Box>
  );
};

export default StockValues;

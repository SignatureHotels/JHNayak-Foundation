import { useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import {
  calculateIntradayChange,
  formatCurrency,
  formatCurrencyCompact,
  resolveStockPriceDisplay,
} from '../../../../utils';
import { useAfterMarketData } from '../../../../api-hooks/insights/useAfterMarketData';
import { useTechnicalPriceFeed } from '../../hooks/useTechnicalPriceFeed';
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
  shouldFetchWhenInView?: boolean;
};

const StockValues = ({
  colorMode,
  shouldFetchWhenInView = false,
}: StockValuesProps) => {
  const styles = useStockValuesStyles(colorMode);
  const {
    stockId,
    stockData,
    ticker,
    chartMeta,
    canFetchPrices,
    pollIntraday,
    rawRealtimeRows,
    rawEodRows,
    sessionVolume,
    latestEodVolume,
    ref: priceFeedRef,
    inView: priceFeedInView,
  } = useTechnicalPriceFeed({
    eodDays: 14,
    fetchRealtime: true,
    shouldFetchWhenInView,
  });
  const secondaryFetchEnabled =
    canFetchPrices && (!shouldFetchWhenInView || priceFeedInView);
  const { data: profileData } = useTechnicalIndicatorProfile(
    ticker,
    secondaryFetchEnabled
  );
  const { data: priceHigh24hData } = useTechnicalIndicatorPriceHigh24h(
    stockId,
    secondaryFetchEnabled
  );
  const { data: afterMarketData } = useAfterMarketData(
    stockId,
    secondaryFetchEnabled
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
    () => calculateIntradayChange(rawRealtimeRows, rawEodRows),
    [rawEodRows, rawRealtimeRows]
  );

  const hasLiveIntraday = pollIntraday && calcStatus === 'ok';
  const liveHigh24h = useMemo(() => {
    if (!Array.isArray(rawRealtimeRows) || rawRealtimeRows.length === 0) {
      return null;
    }

    const highValues = rawRealtimeRows
      .map((row) => Number(row.high))
      .filter((value) => Number.isFinite(value));

    if (highValues.length === 0) {
      return null;
    }

    return Math.max(...highValues);
  }, [rawRealtimeRows]);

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
      value: formatCompactNumber(
        sessionVolume ?? latestEodVolume ?? profileData?.volume ?? stockData?.volume
      ),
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

  return (
    <Box ref={priceFeedRef} sx={styles.container}>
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
    </Box>
  );
};

export default StockValues;

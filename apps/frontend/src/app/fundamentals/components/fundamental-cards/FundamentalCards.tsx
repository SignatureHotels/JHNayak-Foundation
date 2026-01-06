import { useMemo, useCallback } from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { useFundamentalCardsStyles } from './FundamentalCards.styles';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useStocksFundamentalsValuation } from '../../../../api-hooks/fundamentals/useStocksFundamentalsValuation';
import { useStocksFundamentalsCashflow } from '../../../../api-hooks/fundamentals/useStocksFundamentalsCashflow';
import { useStocksFundamentalsMarginGrowth } from '../../../../api-hooks/fundamentals/useStocksFundamentalsMarginGrowth';
import { useStocksFundamentalsBalance } from '../../../../api-hooks/fundamentals/useStocksFundamentalsBalance';
import {
  formatNumber,
  formatCurrencyCompact,
  formatPercentage,
  formatPercentageFromDecimal,
} from '../../../../utils';
import { FundamentalCardData } from '../../utils/types';

/**
 * Gets metric value from API data by metric type
 */
const getMetricValue = (
  data:
    | Array<{
        metric_type?: string;
        metric_value?: number;
      }>
    | undefined,
  metricType: string
): number | null => {
  if (!data) return null;
  const metric = data.find(
    (item) =>
      item.metric_type?.toLowerCase() === metricType.toLowerCase() &&
      item.metric_value !== undefined
  );
  return metric?.metric_value ?? null;
};

const FundamentalCards = () => {
  const styles = useFundamentalCardsStyles();
  const { stockId, stockData } = useStockFromTicker();
  const localCurrency = stockData?.local_currency;

  const {
    data: valuationData,
    isLoading: isLoadingValuation,
    ref: valuationRef,
  } = useStocksFundamentalsValuation(stockId);
  const {
    data: cashflowData,
    isLoading: isLoadingCashflow,
    ref: cashflowRef,
  } = useStocksFundamentalsCashflow(stockId);
  const {
    data: marginGrowthData,
    isLoading: isLoadingMarginGrowth,
    ref: marginGrowthRef,
  } = useStocksFundamentalsMarginGrowth(stockId);
  const {
    data: balanceData,
    isLoading: isLoadingBalance,
    ref: balanceRef,
  } = useStocksFundamentalsBalance(stockId);

  // Transform API data for Valuation card
  const valuationMetrics = useMemo(() => {
    if (!valuationData || valuationData.length === 0) {
      return [
        {
          label: 'Market Cap',
          value: formatCurrencyCompact(0, 1, true, true, localCurrency),
        },
        { label: 'Price to Sales', value: '0' },
        { label: 'Price to book', value: '0' },
        { label: 'P/E Ratio', value: '0' },
      ];
    }

    const marketCap = getMetricValue(valuationData, 'Market Cap');
    const priceToSales = getMetricValue(valuationData, 'Price To Sales');
    const priceToBook = getMetricValue(valuationData, 'Price To Book');
    const peRatio = getMetricValue(valuationData, 'P/E Ratio');

    return [
      {
        label: 'Market Cap',
        value: formatCurrencyCompact(
          marketCap ?? 0,
          1,
          true,
          true,
          localCurrency
        ),
      },
      {
        label: 'Price to Sales',
        value: priceToSales !== null ? formatNumber(priceToSales, 2) : '0',
      },
      {
        label: 'Price to book',
        value: priceToBook !== null ? formatNumber(priceToBook, 2) : '0',
      },
      {
        label: 'P/E Ratio',
        value: peRatio !== null ? formatNumber(peRatio, 2) : '0',
      },
    ];
  }, [valuationData, localCurrency]);

  // Transform API data for Cash Flow card
  const cashflowMetrics = useMemo(() => {
    if (!cashflowData || cashflowData.length === 0) {
      return [
        { label: 'Free Cash Flow Yield', value: '0.00%' },
        { label: 'FCF Per Share/Price', value: '0.00%' },
        { label: 'SBC Adj. Free Cash Flow Yield', value: '0.00%' },
        { label: 'Adj. FCF Per Share/Price', value: '0.00%' },
        { label: 'SBC Impact', value: '0.00%' },
      ];
    }

    const freeCashFlowYield = getMetricValue(
      cashflowData,
      'Free Cash Flow Yield'
    );
    const fcfPerSharePrice = getMetricValue(
      cashflowData,
      'FCF Per Share / Price'
    );
    const sbcAdjFreeCashFlowYield = getMetricValue(
      cashflowData,
      'SBC Adj. Free Cash Flow Yield'
    );
    const adjFcfPerSharePrice = getMetricValue(
      cashflowData,
      'Adj. FCF Per Share / Price'
    );
    const sbcImpact = getMetricValue(cashflowData, 'SBC Impact');

    return [
      {
        label: 'Free Cash Flow Yield',
        value: formatPercentageFromDecimal(freeCashFlowYield, 1),
      },
      {
        label: 'FCF Per Share/Price',
        value: formatPercentageFromDecimal(fcfPerSharePrice, 1),
      },
      {
        label: 'SBC Adj. Free Cash Flow Yield',
        value: formatPercentageFromDecimal(sbcAdjFreeCashFlowYield, 1),
      },
      {
        label: 'Adj. FCF Per Share/Price',
        value: formatPercentageFromDecimal(adjFcfPerSharePrice, 1),
      },
      {
        label: 'SBC Impact',
        value: formatPercentageFromDecimal(sbcImpact, 1),
      },
    ];
  }, [cashflowData]);

  // Transform API data for Margin & Growth card
  const marginGrowthMetrics = useMemo(() => {
    if (!marginGrowthData || marginGrowthData.length === 0) {
      return [
        { label: 'Profit Margin', value: '0.00%' },
        { label: 'Operating Margin', value: '0.00%' },
        { label: 'Quarterly Earning (YoY)', value: '0.00%' },
        { label: 'Quarterly Revenue (YoY)', value: '0.00%' },
      ];
    }

    const profitMargin = getMetricValue(marginGrowthData, 'Profit Margin');
    const operatingMargin = getMetricValue(
      marginGrowthData,
      'Operating Margin'
    );
    const earningsQuarterlyGrowth = getMetricValue(
      marginGrowthData,
      'Quarterly Earning (YoY)'
    );
    const revenueGrowth = getMetricValue(
      marginGrowthData,
      'Quarterly Revenue (YoY)'
    );

    return [
      {
        label: 'Profit Margin',
        value: formatPercentageFromDecimal(profitMargin, 1),
      },
      {
        label: 'Operating Margin',
        value: formatPercentageFromDecimal(operatingMargin, 1),
      },
      {
        label: 'Quarterly Earning (YoY)',
        value: formatPercentageFromDecimal(earningsQuarterlyGrowth, 1),
      },
      {
        label: 'Quarterly Revenue (YoY)',
        value: formatPercentageFromDecimal(revenueGrowth, 1),
      },
    ];
  }, [marginGrowthData]);

  // Transform API data for Balance card
  const balanceMetrics = useMemo(() => {
    if (!balanceData || balanceData.length === 0) {
      return [
        {
          label: 'Cash',
          value: formatCurrencyCompact(0, 1, true, true, localCurrency),
        },
        {
          label: 'Debt',
          value: formatCurrencyCompact(0, 1, true, true, localCurrency),
        },
        {
          label: 'Profit',
          value: formatCurrencyCompact(0, 1, true, true, localCurrency),
        },
        {
          label: 'Net',
          value: formatCurrencyCompact(0, 1, true, true, localCurrency),
        },
      ];
    }

    const cash = getMetricValue(balanceData, 'Cash');
    const debt = getMetricValue(balanceData, 'Debt');
    // Aligning with DB labels: "Profit" and "Net"
    const profit = getMetricValue(balanceData, 'Profit');
    const net = getMetricValue(balanceData, 'Net');

    return [
      {
        label: 'Cash',
        value: formatCurrencyCompact(cash ?? 0, 1, true, true, localCurrency),
      },
      {
        label: 'Debt',
        value: formatCurrencyCompact(debt ?? 0, 1, true, true, localCurrency),
      },
      {
        label: 'Net Income',
        value: formatCurrencyCompact(profit ?? 0, 1, true, true, localCurrency),
      },
      {
        label: 'Net Debt',
        value: formatCurrencyCompact(net ?? 0, 1, true, true, localCurrency),
      },
    ];
  }, [balanceData, localCurrency]);

  // Combine real Valuation, Cash Flow, Margin & Growth, and Balance data
  const cardsData = useMemo(() => {
    return [
      {
        title: 'Valuation',
        metrics: valuationMetrics,
        isLoading: isLoadingValuation,
      } as FundamentalCardData & { isLoading?: boolean },
      {
        title: 'Cash Flow',
        metrics: cashflowMetrics,
        isLoading: isLoadingCashflow,
      } as FundamentalCardData & { isLoading?: boolean },
      {
        title: 'Margin & Growth',
        metrics: marginGrowthMetrics,
        isLoading: isLoadingMarginGrowth,
      } as FundamentalCardData & { isLoading?: boolean },
      {
        title: 'Balance',
        metrics: balanceMetrics,
        isLoading: isLoadingBalance,
      } as FundamentalCardData & { isLoading?: boolean },
    ];
  }, [
    valuationMetrics,
    isLoadingValuation,
    cashflowMetrics,
    isLoadingCashflow,
    marginGrowthMetrics,
    isLoadingMarginGrowth,
    balanceMetrics,
    isLoadingBalance,
  ]);

  const mergedRef = useCallback(
    (node: Element | null) => {
      const refs = [
        valuationRef,
        cashflowRef,
        marginGrowthRef,
        balanceRef,
      ].filter(Boolean) as Array<(el: Element | null) => void>;
      refs.forEach((refFn) => refFn(node));
    },
    [valuationRef, cashflowRef, marginGrowthRef, balanceRef]
  );

  return (
    <Box sx={styles.cardsRow} ref={mergedRef}>
      {cardsData.map((card, index) => {
        const cardWithLoading = card as FundamentalCardData & {
          isLoading?: boolean;
        };
        return (
          <CardLayout key={index} variant="black" sx={styles.card}>
            <Typography variant="h6" sx={styles.cardTitle}>
              {card.title}
            </Typography>
            {cardWithLoading.isLoading ? (
              <Box sx={styles.loadingContainer}>
                <CircularProgress size={24} />
              </Box>
            ) : (
              <Box sx={styles.metricsContainer}>
                {card.metrics.map((metric, metricIndex) => (
                  <Box key={metricIndex} sx={styles.metricRow}>
                    <Typography variant="body2" sx={styles.metricLabel}>
                      {metric.label}
                    </Typography>
                    <Typography variant="body2" sx={styles.metricValue}>
                      {metric.value}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </CardLayout>
        );
      })}
    </Box>
  );
};

export default FundamentalCards;

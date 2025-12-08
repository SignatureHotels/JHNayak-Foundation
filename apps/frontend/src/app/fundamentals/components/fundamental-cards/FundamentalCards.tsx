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
    (item) => item.metric_type === metricType && item.metric_value !== undefined
  );
  return metric?.metric_value ?? null;
};

const FundamentalCards = () => {
  const styles = useFundamentalCardsStyles();
  const { stockId } = useStockFromTicker();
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
        { label: 'Market Cap', value: '$0 B' },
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
        value: formatCurrencyCompact(marketCap ?? 0, 1, true, true),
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
  }, [valuationData]);

  // Transform API data for Cash Flow card
  const cashflowMetrics = useMemo(() => {
    if (!cashflowData || cashflowData.length === 0) {
      return [
        { label: 'Free Cash Flow Yield', value: '$0 B' },
        { label: 'FCF Per Share/Price', value: '($0/$0)' },
        { label: 'SBC Adj. Free Cash Flow Yield', value: '0%' },
        { label: 'Adj. FCF Per Share/Price', value: '($0/$0)' },
        { label: 'SBC Impact', value: '0%' },
      ];
    }

    const freeCashFlow = getMetricValue(cashflowData, 'Free Cash Flow');

    // Format Free Cash Flow Yield (using Free Cash Flow value)
    const freeCashFlowYield = formatCurrencyCompact(
      freeCashFlow ?? 0,
      1,
      true,
      true
    );

    // For metrics that require additional calculations (FCF Per Share/Price, SBC Adj., etc.)
    // We don't have the necessary data (shares, price, SBC data), so we show 0 or placeholder
    // These would typically require additional API calls or calculations
    const fcfPerSharePrice = '($0/$0)';
    const sbcAdjFreeCashFlowYield = '0%';
    const adjFcfPerSharePrice = '($0/$0)';
    const sbcImpact = '0%';

    return [
      {
        label: 'Free Cash Flow Yield',
        value: freeCashFlowYield,
      },
      {
        label: 'FCF Per Share/Price',
        value: fcfPerSharePrice,
      },
      {
        label: 'SBC Adj. Free Cash Flow Yield',
        value: sbcAdjFreeCashFlowYield,
      },
      {
        label: 'Adj. FCF Per Share/Price',
        value: adjFcfPerSharePrice,
      },
      {
        label: 'SBC Impact',
        value: sbcImpact,
      },
    ];
  }, [cashflowData]);

  // Transform API data for Margin & Growth card
  const marginGrowthMetrics = useMemo(() => {
    if (!marginGrowthData || marginGrowthData.length === 0) {
      return [
        { label: 'Profit Margin', value: '$0 B' },
        { label: 'Operating Margin', value: '$0 B' },
        { label: 'Quarterly Earning (YoY)', value: '$0 B' },
        { label: 'Quarterly Revenue (YoY)', value: '0%' },
      ];
    }

    const profitMargin = getMetricValue(marginGrowthData, 'Profit Margin');
    const operatingMargin = getMetricValue(
      marginGrowthData,
      'Operating Margin'
    );
    const earningsQuarterlyGrowth = getMetricValue(
      marginGrowthData,
      'Earnings Quarterly Growth'
    );
    // Quarterly Revenue (YoY) comes from "Revenue Growth" metric_type in the database
    const revenueGrowth = getMetricValue(marginGrowthData, 'Revenue Growth');

    return [
      {
        label: 'Profit Margin',
        value: formatCurrencyCompact(profitMargin ?? 0, 1, true, true),
      },
      {
        label: 'Operating Margin',
        value: formatCurrencyCompact(operatingMargin ?? 0, 1, true, true),
      },
      {
        label: 'Quarterly Earning (YoY)',
        value: formatCurrencyCompact(
          earningsQuarterlyGrowth ?? 0,
          1,
          true,
          true
        ),
      },
      {
        label: 'Quarterly Revenue (YoY)',
        value: formatPercentageFromDecimal(revenueGrowth, 2),
      },
    ];
  }, [marginGrowthData]);

  // Transform API data for Balance card
  const balanceMetrics = useMemo(() => {
    if (!balanceData || balanceData.length === 0) {
      return [
        { label: 'Cash', value: '$0 B' },
        { label: 'Debt', value: '$0 B' },
        { label: 'Profit', value: '$0 B' },
        { label: 'Net', value: '$0 B' },
      ];
    }

    const cash = getMetricValue(balanceData, 'Cash');
    const debt = getMetricValue(balanceData, 'Debt');
    // Profit comes from "Gross Profit" metric_type in the database
    const grossProfit = getMetricValue(balanceData, 'Gross Profit');
    // Net comes from "Net Income" metric_type in the database, formatted as currency
    const netIncome = getMetricValue(balanceData, 'Net Income');

    return [
      {
        label: 'Cash',
        value: formatCurrencyCompact(cash ?? 0, 1, true, true),
      },
      {
        label: 'Debt',
        value: formatCurrencyCompact(debt ?? 0, 1, true, true),
      },
      {
        label: 'Profit',
        value: formatCurrencyCompact(grossProfit ?? 0, 1, true, true),
      },
      {
        label: 'Net',
        value: formatCurrencyCompact(netIncome ?? 0, 1, true, true),
      },
    ];
  }, [balanceData]);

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

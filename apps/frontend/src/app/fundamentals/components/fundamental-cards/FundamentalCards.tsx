import { useMemo } from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { fundamentalCardsData } from '../../mock-data/fundamental-cards-data';
import { useFundamentalCardsStyles } from './FundamentalCards.styles';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useStocksFundamentalsValuation } from '../../../../api-hooks/fundamentals/useStocksFundamentalsValuation';
import { useStocksFundamentalsCashflow } from '../../../../api-hooks/fundamentals/useStocksFundamentalsCashflow';
import { formatNumber } from '../../../../utils';
import { FundamentalCardData } from '../../utils/types';

/**
 * Formats a value in USD to billions with "B" suffix
 * @param value - The value in USD
 * @param decimals - Number of decimal places (default: 1)
 * @returns Formatted string like "$275.5 B"
 */
const formatCurrencyBillions = (
  value: number | null | undefined,
  decimals = 1
): string => {
  if (value === null || value === undefined || value === 0) {
    return '$0 B';
  }

  const billions = value / 1000000000;
  return `$${billions.toFixed(decimals)} B`;
};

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
  const { data: valuationData, isLoading: isLoadingValuation } =
    useStocksFundamentalsValuation(stockId);
  const { data: cashflowData, isLoading: isLoadingCashflow } =
    useStocksFundamentalsCashflow(stockId);

  // Transform API data for Valuation card
  const valuationMetrics = useMemo(() => {
    if (!valuationData || valuationData.length === 0) {
      return [
        { label: 'Market Cap', value: '$0 B' },
        { label: 'Price to Sales', value: '0' },
        { label: 'Price to book', value: '0' },
        { label: 'P/E Ratio', value: '0%' },
      ];
    }

    const marketCap = getMetricValue(valuationData, 'Market Cap');
    const priceToSales = getMetricValue(valuationData, 'Price To Sales');
    const priceToBook = getMetricValue(valuationData, 'Price To Book');
    const peRatio = getMetricValue(valuationData, 'P/E Ratio');

    return [
      {
        label: 'Market Cap',
        value: formatCurrencyBillions(marketCap ?? 0),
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
        value: peRatio !== null ? `${formatNumber(peRatio, 2)}%` : '0%',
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
    const freeCashFlowYield = formatCurrencyBillions(freeCashFlow ?? 0);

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

  // Combine real Valuation and Cash Flow data with mock data for other cards
  const cardsData = useMemo(() => {
    const otherCards = fundamentalCardsData.cards.slice(2); // Margin & Growth, Balance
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
      ...otherCards,
    ];
  }, [
    valuationMetrics,
    isLoadingValuation,
    cashflowMetrics,
    isLoadingCashflow,
  ]);

  return (
    <Box sx={styles.cardsRow}>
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

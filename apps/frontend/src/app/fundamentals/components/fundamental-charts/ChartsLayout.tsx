import { useState, lazy, Suspense } from 'react';

import { Box, IconButton, CircularProgress } from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { COMPONENT_ICONS } from '../../utils/constants';
import { COMPONENT_LABELS } from '../../utils/constants';
import CardLayout from '../../../../components/card-layout/CardLayout';
import ChartModal from './ChartModal';
import FundamentalChart, { ChartType } from './FundamentalAllChart';
import { useChartsLayoutStyles } from './ChartsLayout.styles';
import { FilterPeriod } from '../../utils/period-mapping';
import {
  StocksFreeCashFlowMetricType,
  StocksPriceToEarningMetricType,
} from '@ef-workspace/shared-utility';

interface ChartsLayoutProps {
  selectedPeriod: FilterPeriod;
}

// Lazy load RevenueBySegmentModal to avoid blocking dynamic imports
const RevenueBySegmentModal = lazy(
  () => import('../revenue-by-segment/RevenueBySegmentModal')
);

const chartConfig: Array<{
  type: ChartType;
  label: string;
}> = [
    { type: 'price', label: COMPONENT_LABELS.PRICE },
    // { type: 'valuation', label: COMPONENT_LABELS.VALUATION },
    { type: 'priceToEarning', label: 'Price To Earning' },
    { type: 'revenue', label: COMPONENT_LABELS.REVENUE },
    { type: 'ebidta', label: COMPONENT_LABELS.EBIDTA },
    { type: 'income', label: COMPONENT_LABELS.NET_INCOME },
    { type: 'freeCashFlow', label: COMPONENT_LABELS.FREE_CASH_FLOW },
    { type: 'eps', label: COMPONENT_LABELS.EPS },
    { type: 'cashDepth', label: COMPONENT_LABELS.CASH_AND_DEBT },
    { type: 'returnCapital', label: COMPONENT_LABELS.RETURN_OF_CAPITAL },
    { type: 'share', label: COMPONENT_LABELS.SHARES_OUTSTANDING },
    { type: 'ratio', label: COMPONENT_LABELS.RATIOS },
    { type: 'dividend', label: COMPONENT_LABELS.DIVIDEND },
    // { type: 'revenueBySegment', label: COMPONENT_LABELS.REVENUE_BY_SEGMENT },
    // { type: 'priceToEarning', label: 'Price To Earning' },
  ];

const ratioMetricOptions = [
  'Return on Capital Employed',
  'Gross Margin',
  'Operating Margin',
  'Profit Margin',
];

type FreeCashFlowMetricOption = {
  label: string;
  value: StocksFreeCashFlowMetricType;
};

const freeCashFlowMetricOptions: FreeCashFlowMetricOption[] = [
  { label: 'Free Cash Flow', value: 'Free Cash Flow' },
  { label: 'FCF Per Share', value: 'FCF Per Share' },
  { label: 'FCF & SBC', value: 'FCF & SBC' },
  { label: 'SBC Adj. FCF', value: 'SBC Adj. FCF' },
  { label: 'SBC Adj. FCF Per Share', value: 'SBC Adj. FCF Per Share' },
];

type PriceToEarningMetricOption = {
  label: string;
  value: StocksPriceToEarningMetricType;
};

const priceToEarningMetricOptions: PriceToEarningMetricOption[] = [
  { label: 'Price to Earning', value: 'Price to Earning' },
  { label: 'Free Cash Flow Yield', value: 'Free Cash Flow Yield' },
  { label: 'Price to Sales', value: 'Price to Sales' },
];

const ChartsLayout = ({ selectedPeriod }: ChartsLayoutProps) => {
  const styles = useChartsLayoutStyles();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedChart, setSelectedChart] = useState<ChartType | null>(null);
  const [selectedYear, setSelectedYear] = useState<number>(5);
  const [selectedRatioMetric, setSelectedRatioMetric] = useState<string>(
    ratioMetricOptions[0]
  );
  const [selectedFreeCashFlowMetric, setSelectedFreeCashFlowMetric] =
    useState<StocksFreeCashFlowMetricType>(freeCashFlowMetricOptions[0].value);
  const [selectedPriceToEarningMetric, setSelectedPriceToEarningMetric] =
    useState<StocksPriceToEarningMetricType>(priceToEarningMetricOptions[0].value);

  const handleExpand = (chartType: ChartType) => {
    setSelectedChart(chartType);
    setModalOpen(true);
    setSelectedYear(5); // Reset to 5 years when opening modal
    if (chartType === 'ratio') {
      setSelectedRatioMetric(ratioMetricOptions[0]);
    }
    if (chartType === 'freeCashFlow') {
      setSelectedFreeCashFlowMetric(freeCashFlowMetricOptions[0].value);
    }
    if (chartType === 'priceToEarning') {
      setSelectedPriceToEarningMetric(priceToEarningMetricOptions[0].value);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedChart(null);
    setSelectedYear(5);
  };

  const handleYearChange = (year: number) => {
    setSelectedYear(year);
  };

  const selectedChartConfig = selectedChart
    ? chartConfig.find((config) => config.type === selectedChart)
    : null;

  // Render chart component with year prop
  const renderChartWithYear = () => {
    if (!selectedChartConfig) return null;

    return (
      <FundamentalChart
        chartType={selectedChartConfig.type}
        selectedPeriod={selectedPeriod}
        year={selectedYear}
        ratioMetric={selectedRatioMetric}
        freeCashFlowMetric={selectedFreeCashFlowMetric}
        priceToEarningMetric={selectedPriceToEarningMetric}
      />
    );
  };

  return (
    <>
      <Box sx={styles.container}>
        {chartConfig.map((config, index) => (
          <CardLayout key={index} variant="black" sx={styles.chartCard}>
            <IconButton
              sx={styles.expandButton}
              onClick={() => handleExpand(config.type)}
              size="small"
            >
              <Icon
                path={COMPONENT_ICONS.EXPAND}
                size={0.9}
                color={themeColors.white}
              />
            </IconButton>
            <FundamentalChart
              chartType={config.type}
              selectedPeriod={selectedPeriod}
            />
          </CardLayout>
        ))}
        {/* Render Funding Sources Analysis as a full-width chart */}
        <Box sx={{ gridColumn: '1 / -1', width: '100%' }}>
          <CardLayout variant="black" sx={styles.chartCard}>
            <IconButton
              sx={styles.expandButton}
              onClick={() => handleExpand('fundingSources')}
              size="small"
            >
              <Icon
                path={COMPONENT_ICONS.EXPAND}
                size={0.9}
                color={themeColors.white}
              />
            </IconButton>
            <FundamentalChart
              chartType="fundingSources"
              selectedPeriod={selectedPeriod}
            />
          </CardLayout>
        </Box>
      </Box>
      {selectedChartConfig &&
        (selectedChart === 'revenueBySegment' ? (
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
                <CircularProgress size={24} />
              </Box>
            }
          >
            <RevenueBySegmentModal
              open={modalOpen}
              onClose={handleCloseModal}
              title={selectedChartConfig.label}
              selectedYear={selectedYear}
              onYearChange={handleYearChange}
            >
              {renderChartWithYear()}
            </RevenueBySegmentModal>
          </Suspense>
        ) : (
          <ChartModal
            open={modalOpen}
            onClose={handleCloseModal}
            title={selectedChartConfig.label}
            selectedYear={selectedYear}
            onYearChange={handleYearChange}
            ratioMetrics={
              selectedChart === 'ratio' ? ratioMetricOptions : undefined
            }
            selectedRatioMetric={
              selectedChart === 'ratio' ? selectedRatioMetric : undefined
            }
            onRatioMetricChange={
              selectedChart === 'ratio'
                ? (metric) => setSelectedRatioMetric(metric)
                : undefined
            }
            freeCashFlowMetrics={
              selectedChart === 'freeCashFlow'
                ? freeCashFlowMetricOptions
                : undefined
            }
            selectedFreeCashFlowMetric={
              selectedChart === 'freeCashFlow'
                ? selectedFreeCashFlowMetric
                : undefined
            }
            onFreeCashFlowMetricChange={
              selectedChart === 'freeCashFlow'
                ? (metric) => setSelectedFreeCashFlowMetric(metric as StocksFreeCashFlowMetricType)
                : undefined
            }
            priceToEarningMetrics={
              selectedChart === 'priceToEarning'
                ? priceToEarningMetricOptions
                : undefined
            }
            selectedPriceToEarningMetric={
              selectedChart === 'priceToEarning'
                ? selectedPriceToEarningMetric
                : undefined
            }
            onPriceToEarningMetricChange={
              selectedChart === 'priceToEarning'
                ? (metric) => setSelectedPriceToEarningMetric(metric as StocksPriceToEarningMetricType)
                : undefined
            }
          >
            {renderChartWithYear()}
          </ChartModal>
        ))}
      {(selectedChart === 'fundingSources') && (
        <ChartModal
          open={modalOpen}
          onClose={handleCloseModal}
          title="Funding Sources Analysis"
          selectedYear={selectedYear}
          onYearChange={handleYearChange}
          hideYearFilter={true}
        >
          <FundamentalChart
            chartType="fundingSources"
            selectedPeriod={selectedPeriod}
            year={selectedYear}
          />
        </ChartModal>
      )}
    </>
  );
};

export default ChartsLayout;

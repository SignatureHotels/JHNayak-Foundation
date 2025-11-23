import { useState } from 'react';
import React from 'react';
import { Box, useTheme, IconButton, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { COMPONENT_ICONS } from '../../utils/constants';
import CardLayout from '../../../../components/card-layout/CardLayout';
import ChartModal from './ChartModal';
import PriceChart from './PriceChart';
import ValuationChart from './ValuationChart';
import RevenueChart from './RevenueChart';
import EBIDTAChart from './EBIDTAChart';
import FreeCashFlowChart from './FreeCahshFlowChart';
import CashDepthChart from './CashDepthChart';
import ReturnCapitalChart from './ReturnCapitalChart';
import ShareChart from './ShareChart';
import RatioChart from './RatioChart';
import EPSChart from './EPSChart';
import DividendChart from './DividendChart';
import IncomeChart from './IncomeChart';
import { COMPONENT_LABELS } from '../../utils/constants';

const useChartsLayoutStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gridTemplateRows: 'repeat(4, 1fr)',
      gap: theme.spacing(2),
      ...commonStyles.mt(2),
    },
    chartCard: {
      width: '100%',
      height: theme.spacing(47.5), // 380px / 8 = 47.5
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      position: 'relative',
    },
    expandButton: {
      position: 'absolute',
      top: theme.spacing(1),
      right: theme.spacing(1),
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      zIndex: 10,
      ...commonStyles.backgroundColor(alpha(themeColors.black, 0.6)),
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.black, 0.8)),
      },
      '& svg': {
        color: themeColors.white,
      },
    },
  };
};

type ChartType =
  | 'price'
  | 'valuation'
  | 'revenue'
  | 'ebidta'
  | 'income'
  | 'freeCashFlow'
  | 'eps'
  | 'cashDepth'
  | 'returnCapital'
  | 'share'
  | 'ratio'
  | 'dividend';

const chartConfig: Array<{
  type: ChartType;
  label: string;
  component: React.ReactNode;
}> = [
  { type: 'price', label: COMPONENT_LABELS.PRICE, component: <PriceChart /> },
  {
    type: 'valuation',
    label: COMPONENT_LABELS.VALUATION,
    component: <ValuationChart />,
  },
  {
    type: 'revenue',
    label: COMPONENT_LABELS.REVENUE,
    component: <RevenueChart />,
  },
  {
    type: 'ebidta',
    label: COMPONENT_LABELS.EBIDTA,
    component: <EBIDTAChart />,
  },
  {
    type: 'income',
    label: COMPONENT_LABELS.NET_INCOME,
    component: <IncomeChart />,
  },
  {
    type: 'freeCashFlow',
    label: COMPONENT_LABELS.FREE_CASH_FLOW,
    component: <FreeCashFlowChart />,
  },
  { type: 'eps', label: COMPONENT_LABELS.EPS, component: <EPSChart /> },
  {
    type: 'cashDepth',
    label: COMPONENT_LABELS.CASH_AND_DEBT,
    component: <CashDepthChart />,
  },
  {
    type: 'returnCapital',
    label: COMPONENT_LABELS.RETURN_OF_CAPITAL,
    component: <ReturnCapitalChart />,
  },
  {
    type: 'share',
    label: COMPONENT_LABELS.SHARES_OUTSTANDING,
    component: <ShareChart />,
  },
  { type: 'ratio', label: COMPONENT_LABELS.RATIOS, component: <RatioChart /> },
  {
    type: 'dividend',
    label: COMPONENT_LABELS.DIVIDEND,
    component: <DividendChart />,
  },
];

const ChartsLayout = () => {
  const styles = useChartsLayoutStyles();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedChart, setSelectedChart] = useState<ChartType | null>(null);
  const [selectedYear, setSelectedYear] = useState<number>(1);

  const handleExpand = (chartType: ChartType) => {
    setSelectedChart(chartType);
    setModalOpen(true);
    setSelectedYear(1); // Reset to 1 year when opening modal
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedChart(null);
    setSelectedYear(1);
  };

  const handleYearChange = (year: number) => {
    setSelectedYear(year);
  };

  const selectedChartConfig = selectedChart
    ? chartConfig.find((config) => config.type === selectedChart)
    : null;

  // Render chart component with year prop based on chart type
  const renderChartWithYear = () => {
    if (!selectedChartConfig) return null;

    const { type } = selectedChartConfig;
    const commonProps = { year: selectedYear };

    switch (type) {
      case 'price':
        return <PriceChart {...commonProps} />;
      case 'valuation':
        return <ValuationChart {...commonProps} />;
      case 'revenue':
        return <RevenueChart {...commonProps} />;
      case 'ebidta':
        return <EBIDTAChart {...commonProps} />;
      case 'income':
        return <IncomeChart {...commonProps} />;
      case 'freeCashFlow':
        return <FreeCashFlowChart {...commonProps} />;
      case 'eps':
        return <EPSChart {...commonProps} />;
      case 'cashDepth':
        return <CashDepthChart {...commonProps} />;
      case 'returnCapital':
        return <ReturnCapitalChart {...commonProps} />;
      case 'share':
        return <ShareChart {...commonProps} />;
      case 'ratio':
        return <RatioChart {...commonProps} />;
      case 'dividend':
        return <DividendChart {...commonProps} />;
      default:
        return null;
    }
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
            {config.component}
          </CardLayout>
        ))}
      </Box>
      {selectedChartConfig && (
        <ChartModal
          open={modalOpen}
          onClose={handleCloseModal}
          title={selectedChartConfig.label}
          selectedYear={selectedYear}
          onYearChange={handleYearChange}
        >
          {renderChartWithYear()}
        </ChartModal>
      )}
    </>
  );
};

export default ChartsLayout;

import { useState } from 'react';
import React from 'react';
import { Box, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { COMPONENT_ICONS } from '../../utils/constants';
import { COMPONENT_LABELS } from '../../utils/constants';
import CardLayout from '../../../../components/card-layout/CardLayout';
import ChartModal from './ChartModal';
import FundamentalChart, { ChartType } from './FundamentalAllChart';
import { useChartsLayoutStyles } from './ChartsLayout.styles';

const chartConfig: Array<{
  type: ChartType;
  label: string;
}> = [
  { type: 'price', label: COMPONENT_LABELS.PRICE },
  { type: 'valuation', label: COMPONENT_LABELS.VALUATION },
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

  // Render chart component with year prop
  const renderChartWithYear = () => {
    if (!selectedChartConfig) return null;

    return (
      <FundamentalChart
        chartType={selectedChartConfig.type}
        year={selectedYear}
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
            <FundamentalChart chartType={config.type} />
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

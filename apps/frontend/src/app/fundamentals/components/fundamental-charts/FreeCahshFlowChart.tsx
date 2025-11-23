import { COMPONENT_LABELS } from '../../utils/constants';
import { freeCashFlowChartData } from '../../mock-data/free-cash-flow-chart-data';
import { BarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseBarCharts from '../base-style-charts/BaseBarCharts';

interface FreeCashFlowChartProps {
  data?: BarChartData;
  year?: number;
}

const FreeCashFlowChart = ({
  data = freeCashFlowChartData,
  year,
}: FreeCashFlowChartProps) => {
  const chartData: BarChartData = year && data.years?.[year]
    ? { ...data, chartData: data.years[year] }
    : data;
  return (
    <BaseBarCharts
      title={COMPONENT_LABELS.FREE_CASH_FLOW}
      data={chartData}
      color={themeColors.lightBlue}
    />
  );
};

export default FreeCashFlowChart;

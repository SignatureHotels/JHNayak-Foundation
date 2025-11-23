import { COMPONENT_LABELS } from '../../utils/constants';
import { cashDebtChartData } from '../../mock-data/cash-debt-chart-data';
import { StackedBarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseStackedBarChart from '../base-style-charts/BaseStackedBarChart';

interface CashDepthChartProps {
  data?: StackedBarChartData;
  year?: number;
}

const CashDepthChart = ({ data = cashDebtChartData, year }: CashDepthChartProps) => {
  const chartData: StackedBarChartData = year && data.years?.[year]
    ? { ...data, chartData: data.years[year] }
    : data;
  return (
    <BaseStackedBarChart
      title={COMPONENT_LABELS.CASH_AND_DEBT}
      data={chartData}
      cashColor={themeColors.green}
      debtColor={themeColors.white}
    />
  );
};

export default CashDepthChart;

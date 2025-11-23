import { COMPONENT_LABELS } from '../../utils/constants';
import { incomeChartData } from '../../mock-data/income-chart-data';
import { PriceChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseChart from '../base-style-charts/BaseLineChart';

interface IncomeChartProps {
  data?: PriceChartData;
  year?: number;
}

const IncomeChart = ({ data = incomeChartData, year }: IncomeChartProps) => {
  const chartData: PriceChartData = year && data.years?.[year]
    ? { ...data, chartData: data.years[year] }
    : data;
  return (
    <BaseChart
      title={COMPONENT_LABELS.NET_INCOME}
      data={chartData}
      color={themeColors.red}
    />
  );
};

export default IncomeChart;

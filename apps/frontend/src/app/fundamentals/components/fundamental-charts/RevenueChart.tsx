import { COMPONENT_LABELS } from '../../utils/constants';
import { revenueChartData } from '../../mock-data/revenue-chart-data';
import { BarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseBarCharts from '../base-style-charts/BaseBarCharts';

interface RevenueChartProps {
  data?: BarChartData;
  year?: number;
}

const RevenueChart = ({ data = revenueChartData, year }: RevenueChartProps) => {
  const chartData: BarChartData = year && data.years?.[year]
    ? { ...data, chartData: data.years[year] }
    : data;
  return (
    <BaseBarCharts
      title={COMPONENT_LABELS.REVENUE}
      data={chartData}
      color={themeColors.lightBlue}
    />
  );
};

export default RevenueChart;

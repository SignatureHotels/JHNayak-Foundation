import { COMPONENT_LABELS } from '../../utils/constants';
import { ratiosChartData } from '../../mock-data/ratios-chart-data';
import { GroupedBarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseGroupedBarChart from '../base-style-charts/BaseGroupedBarChart';

interface RatioChartProps {
  data?: GroupedBarChartData;
  year?: number;
}

const RatioChart = ({ data = ratiosChartData, year }: RatioChartProps) => {
  const chartData: GroupedBarChartData = year && data.years?.[year]
    ? { ...data, chartData: data.years[year] }
    : data;
  return (
    <BaseGroupedBarChart
      title={COMPONENT_LABELS.RATIOS}
      data={chartData}
      color={themeColors.lightBlue}
    />
  );
};

export default RatioChart;

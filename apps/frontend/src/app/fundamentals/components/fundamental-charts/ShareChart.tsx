import { COMPONENT_LABELS } from '../../utils/constants';
import { sharesOutstandingChartData } from '../../mock-data/shares-outstanding-chart-data';
import { GroupedBarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseGroupedBarChart from '../base-style-charts/BaseGroupedBarChart';

interface ShareChartProps {
  data?: GroupedBarChartData;
  year?: number;
}

const ShareChart = ({ data = sharesOutstandingChartData, year }: ShareChartProps) => {
  const chartData: GroupedBarChartData = year && data.years?.[year]
    ? { ...data, chartData: data.years[year] }
    : data;
  return (
    <BaseGroupedBarChart
      title={COMPONENT_LABELS.SHARES_OUTSTANDING}
      data={chartData}
      color={themeColors.lightBlue}
    />
  );
};

export default ShareChart;

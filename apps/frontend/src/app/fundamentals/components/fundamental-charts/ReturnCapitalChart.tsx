import { COMPONENT_LABELS } from '../../utils/constants';
import { returnCapitalChartData } from '../../mock-data/return-capital-chart-data';
import { GroupedBarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseGroupedBarChart from '../base-style-charts/BaseGroupedBarChart';

interface ReturnCapitalChartProps {
  data?: GroupedBarChartData;
  year?: number;
}

const ReturnCapitalChart = ({
  data = returnCapitalChartData,
  year,
}: ReturnCapitalChartProps) => {
  const chartData: GroupedBarChartData = year && data.years?.[year]
    ? { ...data, chartData: data.years[year] }
    : data;
  return (
    <BaseGroupedBarChart
      title={COMPONENT_LABELS.RETURN_OF_CAPITAL}
      data={chartData}
      color={themeColors.lightBlue}
    />
  );
};

export default ReturnCapitalChart;

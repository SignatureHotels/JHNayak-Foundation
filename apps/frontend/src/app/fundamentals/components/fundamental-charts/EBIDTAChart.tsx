import { COMPONENT_LABELS } from '../../utils/constants';
import { ebidtaChartData } from '../../mock-data/ebidta-chart-data';
import { BarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseBarCharts from '../base-style-charts/BaseBarCharts';

interface EBIDTAChartProps {
  data?: BarChartData;
  year?: number;
}

const EBIDTAChart = ({ data = ebidtaChartData, year }: EBIDTAChartProps) => {
  const chartData: BarChartData = year && data.years?.[year]
    ? { ...data, chartData: data.years[year] }
    : data;
  return (
    <BaseBarCharts
      title={COMPONENT_LABELS.EBIDTA}
      data={chartData}
      color={themeColors.lightBlue}
    />
  );
};

export default EBIDTAChart;

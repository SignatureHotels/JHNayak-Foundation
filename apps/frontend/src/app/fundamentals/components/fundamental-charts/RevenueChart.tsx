import { ComponentLabels } from '../../utils/constants';
import { revenueChartData } from '../../mock-data/revenue-chart-data';
import { BarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseBarCharts from '../base-style-charts/BaseBarCharts';

interface RevenueChartProps {
  data?: BarChartData;
}

const RevenueChart = ({ data = revenueChartData }: RevenueChartProps) => {
  return (
    <BaseBarCharts
      title={ComponentLabels.REVENUE}
      data={data}
      color={themeColors.lightBlue}
    />
  );
};

export default RevenueChart;

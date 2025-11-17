import { ComponentLabels } from '../../utils/constants';
import { ratiosChartData } from '../../mock-data/ratios-chart-data';
import { GroupedBarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseGroupedBarChart from '../base-style-charts/BaseGroupedBarChart';

interface RatioChartProps {
  data?: GroupedBarChartData;
}

const RatioChart = ({ data = ratiosChartData }: RatioChartProps) => {
  return (
    <BaseGroupedBarChart
      title={ComponentLabels.RATIOS}
      data={data}
      color={themeColors.lightBlue}
    />
  );
};

export default RatioChart;

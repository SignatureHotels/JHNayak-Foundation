import { ComponentLabels } from '../../utils/constants';
import { sharesOutstandingChartData } from '../../mock-data/shares-outstanding-chart-data';
import { GroupedBarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseGroupedBarChart from '../base-style-charts/BaseGroupedBarChart';

interface ShareChartProps {
  data?: GroupedBarChartData;
}

const ShareChart = ({ data = sharesOutstandingChartData }: ShareChartProps) => {
  return (
    <BaseGroupedBarChart
      title={ComponentLabels.SHARES_OUTSTANDING}
      data={data}
      color={themeColors.lightBlue}
    />
  );
};

export default ShareChart;

import { ComponentLabels } from '../../utils/constants';
import { returnCapitalChartData } from '../../mock-data/return-capital-chart-data';
import { GroupedBarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseGroupedBarChart from '../base-style-charts/BaseGroupedBarChart';

interface ReturnCapitalChartProps {
  data?: GroupedBarChartData;
}

const ReturnCapitalChart = ({
  data = returnCapitalChartData,
}: ReturnCapitalChartProps) => {
  return (
    <BaseGroupedBarChart
      title={ComponentLabels.RETURN_OF_CAPITAL}
      data={data}
      color={themeColors.lightBlue}
    />
  );
};

export default ReturnCapitalChart;

import { ComponentLabels } from '../../utils/constants';
import { cashDebtChartData } from '../../mock-data/cash-debt-chart-data';
import { StackedBarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseStackedBarChart from '../base-style-charts/BaseStackedBarChart';

interface CashDepthChartProps {
  data?: StackedBarChartData;
}

const CashDepthChart = ({ data = cashDebtChartData }: CashDepthChartProps) => {
  return (
    <BaseStackedBarChart
      title={ComponentLabels.CASH_AND_DEBT}
      data={data}
      cashColor={themeColors.green}
      debtColor={themeColors.white}
    />
  );
};

export default CashDepthChart;

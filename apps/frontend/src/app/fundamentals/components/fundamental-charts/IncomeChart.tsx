import { ComponentLabels } from '../../utils/constants';
import { incomeChartData } from '../../mock-data/income-chart-data';
import { PriceChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseChart from '../base-style-charts/BaseLineChart';

interface IncomeChartProps {
  data?: PriceChartData;
}

const IncomeChart = ({ data = incomeChartData }: IncomeChartProps) => {
  return (
    <BaseChart
      title={ComponentLabels.NET_INCOME}
      data={data}
      color={themeColors.red}
    />
  );
};

export default IncomeChart;

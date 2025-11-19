import { ComponentLabels } from '../../utils/constants';
import { freeCashFlowChartData } from '../../mock-data/free-cash-flow-chart-data';
import { BarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseBarCharts from '../base-style-charts/BaseBarCharts';

interface FreeCashFlowChartProps {
  data?: BarChartData;
}

const FreeCashFlowChart = ({
  data = freeCashFlowChartData,
}: FreeCashFlowChartProps) => {
  return (
    <BaseBarCharts
      title={ComponentLabels.FREE_CASH_FLOW}
      data={data}
      color={themeColors.lightBlue}
    />
  );
};

export default FreeCashFlowChart;

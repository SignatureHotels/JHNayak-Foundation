import { ComponentLabels } from '../../utils/constants';
import { ebidtaChartData } from '../../mock-data/ebidta-chart-data';
import { BarChartData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import BaseBarCharts from '../base-style-charts/BaseBarCharts';

interface EBIDTAChartProps {
  data?: BarChartData;
}

const EBIDTAChart = ({ data = ebidtaChartData }: EBIDTAChartProps) => {
  return (
    <BaseBarCharts
      title={ComponentLabels.EBIDTA}
      data={data}
      color={themeColors.lightBlue}
    />
  );
};

export default EBIDTAChart;

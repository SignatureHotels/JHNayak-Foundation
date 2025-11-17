import { ComponentLabels } from '../../utils/constants';
import { epsChartData } from '../../mock-data/eps-chart-data';
import { PriceChartData } from '../../utils/types';
import BaseChart from '../base-style-charts/BaseLineChart';

interface EPSChartProps {
  data?: PriceChartData;
}

const EPSChart = ({ data = epsChartData }: EPSChartProps) => {
  return <BaseChart title={ComponentLabels.EPS} data={data} />;
};

export default EPSChart;

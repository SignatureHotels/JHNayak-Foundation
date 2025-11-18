import { ComponentLabels } from '../../utils/constants';
import { valuationChartData } from '../../mock-data/valuation-chart-data';
import { PriceChartData } from '../../utils/types';
import BaseChart from '../base-style-charts/BaseLineChart';

interface ValuationChartProps {
  data?: PriceChartData;
}

const ValuationChart = ({ data = valuationChartData }: ValuationChartProps) => {
  return <BaseChart title={ComponentLabels.VALUATION} data={data} />;
};

export default ValuationChart;

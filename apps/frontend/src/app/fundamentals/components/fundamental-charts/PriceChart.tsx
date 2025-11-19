import { ComponentLabels } from '../../utils/constants';
import { priceChartData } from '../../mock-data/price-chart-data';
import { PriceChartData } from '../../utils/types';
import BaseChart from '../base-style-charts/BaseLineChart';

interface PriceChartProps {
  data?: PriceChartData;
}

const PriceChart = ({ data = priceChartData }: PriceChartProps) => {
  return <BaseChart title={ComponentLabels.PRICE} data={data} />;
};

export default PriceChart;

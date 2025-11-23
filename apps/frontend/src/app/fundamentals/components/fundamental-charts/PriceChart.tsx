import { COMPONENT_LABELS } from '../../utils/constants';
import { priceChartData } from '../../mock-data/price-chart-data';
import { PriceChartData } from '../../utils/types';
import BaseChart from '../base-style-charts/BaseLineChart';

interface PriceChartProps {
  data?: PriceChartData;
  year?: number;
}

const PriceChart = ({ data = priceChartData, year }: PriceChartProps) => {
  // Filter data by year if year is provided and years data exists
  const chartData: PriceChartData = year && data.years?.[year]
    ? { ...data, chartData: data.years[year] }
    : data;

  return <BaseChart title={COMPONENT_LABELS.PRICE} data={chartData} />;
};

export default PriceChart;

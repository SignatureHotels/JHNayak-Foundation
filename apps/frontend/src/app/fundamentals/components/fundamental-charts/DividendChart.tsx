import { COMPONENT_LABELS } from '../../utils/constants';
import { dividendChartData } from '../../mock-data/dividend-chart-data';
import { PriceChartData } from '../../utils/types';
import BaseChart from '../base-style-charts/BaseLineChart';

interface DividendChartProps {
  data?: PriceChartData;
  year?: number;
}

const DividendChart = ({ data = dividendChartData, year }: DividendChartProps) => {
  const chartData: PriceChartData = year && data.years?.[year]
    ? { ...data, chartData: data.years[year] }
    : data;
  return <BaseChart title={COMPONENT_LABELS.DIVIDEND} data={chartData} />;
};

export default DividendChart;

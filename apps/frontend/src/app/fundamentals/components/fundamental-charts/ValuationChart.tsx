import { COMPONENT_LABELS } from '../../utils/constants';
import { valuationChartData } from '../../mock-data/valuation-chart-data';
import { PriceChartData } from '../../utils/types';
import BaseChart from '../base-style-charts/BaseLineChart';

interface ValuationChartProps {
  data?: PriceChartData;
  year?: number;
}

const ValuationChart = ({ data = valuationChartData, year }: ValuationChartProps) => {
  const chartData: PriceChartData = year && data.years?.[year]
    ? { ...data, chartData: data.years[year] }
    : data;
  return <BaseChart title={COMPONENT_LABELS.VALUATION} data={chartData} />;
};

export default ValuationChart;

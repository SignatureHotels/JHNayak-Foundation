import { COMPONENT_LABELS } from '../../utils/constants';
import { epsChartData } from '../../mock-data/eps-chart-data';
import { PriceChartData } from '../../utils/types';
import BaseChart from '../base-style-charts/BaseLineChart';

interface EPSChartProps {
  data?: PriceChartData;
  year?: number;
}

const EPSChart = ({ data = epsChartData, year }: EPSChartProps) => {
  const chartData: PriceChartData = year && data.years?.[year]
    ? { ...data, chartData: data.years[year] }
    : data;
  return <BaseChart title={COMPONENT_LABELS.EPS} data={chartData} />;
};

export default EPSChart;

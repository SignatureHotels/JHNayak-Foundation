import { ComponentLabels } from '../../utils/constants';
import { dividendChartData } from '../../mock-data/dividend-chart-data';
import { PriceChartData } from '../../utils/types';
import BaseChart from '../base-style-charts/BaseLineChart';

interface DividendChartProps {
  data?: PriceChartData;
}

const DividendChart = ({ data = dividendChartData }: DividendChartProps) => {
  return <BaseChart title={ComponentLabels.DIVIDEND} data={data} />;
};

export default DividendChart;

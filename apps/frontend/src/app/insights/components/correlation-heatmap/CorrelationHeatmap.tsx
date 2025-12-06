import { Box } from '@mui/material';
import {
  correlationHeatmapData,
  correlationLabels,
} from '../../mock-data/correlation-heatmap';
import { COMPONENT_COLORS, ChartLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { themeColors } from '../../../../theme/palette';
import { SectionHeader } from '../../../../components/section-header';
import { HeatmapRow, ColumnLabels } from './';
import { useCorrelationHeatmapStyles } from './CorrelationHeatmap.styles';

interface CorrelationHeatmapProps {
  stockId: number;
}

const CorrelationHeatmap = ({ stockId }: CorrelationHeatmapProps) => {
  const styles = useCorrelationHeatmapStyles();

  // TODO: Replace mock data with API call using stockId
  // const { data: heatmapData } = useStockCorrelationHeatmap(stockId);

  // Get value for a specific row and column
  const getValue = (row: string, column: string): number | null => {
    const data = correlationHeatmapData.find(
      (d) => d.row === row && d.column === column
    );
    return data ? data.value : null;
  };

  // Get color based on value (green for positive, red for negative)
  const getCellColor = (value: number | null): string => {
    if (value === null) return themeColors.black;
    return value >= 0
      ? COMPONENT_COLORS.CORRELATION_CARD
      : themeColors.red;
  };

  return (
    <CardLayout variant="black" sx={styles.cardContainer}>
      <SectionHeader title={ChartLabels.CORRELATION_HEATMAP} innerHeader />
      <Box sx={styles.heatmapContainer}>
        {correlationLabels.map((rowLabel) => (
          <HeatmapRow
            key={rowLabel}
            rowLabel={rowLabel}
            columnLabels={correlationLabels}
            getCellColor={getCellColor}
            getValue={getValue}
          />
        ))}
        <ColumnLabels labels={correlationLabels} />
      </Box>
    </CardLayout>
  );
};

export default CorrelationHeatmap;

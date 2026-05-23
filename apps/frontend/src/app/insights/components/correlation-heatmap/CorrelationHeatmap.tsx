import { Box } from '@mui/material';
import { COMPONENT_COLORS, ChartLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { themeColors } from '../../../../theme/palette';
import { SectionHeader } from '../../../../components/section-header';
import { HeatmapRow, ColumnLabels } from './';
import { useCorrelationHeatmapStyles } from './CorrelationHeatmap.styles';
import { useInstrumentCorrelationMatrixLatest } from '../../../../api-hooks/insights/useInstrumentCorrelationMatrixLatest';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';

interface CorrelationHeatmapProps {
  stockId: number;
}

const CorrelationHeatmap = ({ stockId }: CorrelationHeatmapProps) => {
  const styles = useCorrelationHeatmapStyles();
  const { ticker, providerTicker } = useStockFromTicker();
  const queryTicker = providerTicker || ticker || undefined;
  const { data = [], isLoading, isError } = useInstrumentCorrelationMatrixLatest(
    true,
    queryTicker
  );

  const stripPrefix = (entity: string) => entity.replace(/^[^_]+_/, '');

  const labelsSet = new Set<string>();
  data.forEach((item) => {
    if (item.entity_a) labelsSet.add(stripPrefix(item.entity_a));
    if (item.entity_b) labelsSet.add(stripPrefix(item.entity_b));
  });
  const labels = Array.from(labelsSet);

  const valueMap = new Map<string, number | null>();
  data.forEach((item) => {
    if (!item.entity_a || !item.entity_b) return;
    const row = stripPrefix(item.entity_a);
    const col = stripPrefix(item.entity_b);
    const key = `${row}||${col}`;
    valueMap.set(key, item.correlation_value ?? null);
  });

  const getValue = (row: string, column: string): number | null => {
    const direct = valueMap.get(`${row}||${column}`);
    if (direct !== undefined) return direct;
    const reverse = valueMap.get(`${column}||${row}`);
    return reverse !== undefined ? reverse : null;
  };

  // Get value for a specific row and column
  const getCellColor = (value: number | null): string => {
    if (value === null) return themeColors.black;
    return value >= 0
      ? COMPONENT_COLORS.CORRELATION_CARD
      : themeColors.red;
  };

  if (isLoading) {
    return (
      <CardLayout variant="black" sx={styles.cardContainer}>
        <SectionHeader title={ChartLabels.CORRELATION_HEATMAP} innerHeader />
        <Box sx={{ color: 'text.secondary', padding: 2 }}>Loading...</Box>
      </CardLayout>
    );
  }

  if (isError || labels.length === 0) {
    return (
      <CardLayout variant="black" sx={styles.cardContainer}>
        <SectionHeader title={ChartLabels.CORRELATION_HEATMAP} innerHeader />
        <Box sx={{ color: 'text.secondary', padding: 2 }}>
          No correlation data available
        </Box>
      </CardLayout>
    );
  }

  return (
    <CardLayout variant="black" sx={styles.cardContainer}>
      <SectionHeader title={ChartLabels.CORRELATION_HEATMAP} innerHeader />
      <Box sx={styles.heatmapContainer}>
        {labels.map((rowLabel) => (
          <HeatmapRow
            key={rowLabel}
            rowLabel={rowLabel}
            columnLabels={labels}
            getCellColor={getCellColor}
            getValue={getValue}
          />
        ))}
        <ColumnLabels labels={labels} />
      </Box>
    </CardLayout>
  );
};

export default CorrelationHeatmap;

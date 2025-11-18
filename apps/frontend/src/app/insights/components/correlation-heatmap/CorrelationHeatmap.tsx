import { Box, useTheme } from '@mui/material';
import {
  correlationHeatmapData,
  correlationLabels,
} from '../../mock-data/correlation-heatmap';
import { ComponentColors, ChartLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { SectionHeader } from '../../../../components/section-header';
import HeatmapRow from './HeatmapRow';
import ColumnLabels from './ColumnLabels';

const useCorrelationHeatmapStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardContainer: {
      ...commonStyles.backgroundColor(ComponentColors.BG_BLACK),
      flex: 1,
      minHeight: 0,
      padding: theme.spacing(2),
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    heatmapContainer: {
      ...commonStyles.flexColumnGap(0.5),
    },
  };
};

const CorrelationHeatmap = () => {
  const styles = useCorrelationHeatmapStyles();

  // Get value for a specific row and column
  const getValue = (row: string, column: string): number | null => {
    const data = correlationHeatmapData.find(
      (d) => d.row === row && d.column === column
    );
    return data ? data.value : null;
  };

  // Get color based on value (green for positive, red for negative)
  const getCellColor = (value: number | null): string => {
    if (value === null) return ComponentColors.BG_BLACK;
    return value >= 0
      ? ComponentColors.CORRELATION_CARD
      : ComponentColors.PRICE_RED;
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

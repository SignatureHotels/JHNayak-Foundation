import { Box, useTheme } from '@mui/material';
import {
  correlationHeatmapData,
  correlationLabels,
} from '../../mock-data/correlation-heatmap';
import { COMPONENT_COLORS, ChartLabels } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { SectionHeader } from '../../../../components/section-header';
import HeatmapRow from './HeatmapRow';
import ColumnLabels from './ColumnLabels';

const useCorrelationHeatmapStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      flex: 1,
      minHeight: 0,
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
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

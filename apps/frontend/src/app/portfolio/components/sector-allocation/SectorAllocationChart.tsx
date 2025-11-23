import { AgChartOptions } from 'ag-charts-community';
import { AgCharts } from 'ag-charts-react';
import { useMemo } from 'react';
import { useTheme } from '@mui/material';
import { sectorAllocationData } from '../../dummy-data/sector-allocation-data';
import { themeColors } from '../../../../theme/palette';

const useSectorAllocationChartStyles = () => {
  const theme = useTheme();

  const calloutLabelFontSize =
    typeof theme.typography.body2.fontSize === 'string'
      ? parseInt(theme.typography.body2.fontSize, 10)
      : 14;

  const sectorLabelFontSize =
    typeof theme.typography.body1.fontSize === 'string'
      ? parseInt(theme.typography.body1.fontSize, 10)
      : 16;

  const fontFamily =
    (theme.typography.fontFamily as string) || 'Golos Text, sans-serif';

  return {
    chartHeight: 430,
    calloutLabelColor: themeColors.white,
    calloutLabelFontFamily: fontFamily,
    calloutLabelFontSize,
    sectorLabelColor: themeColors.black,
    sectorLabelFontWeight: theme.typography.body1.fontWeight || 400,
    sectorLabelFontFamily: fontFamily,
    sectorLabelFontSize,
    backgroundColor: themeColors.black,
  };
};

const SectorAllocationChart = () => {
  const styles = useSectorAllocationChartStyles();

  const chartOptions = useMemo<AgChartOptions>(() => {
    return {
      data: sectorAllocationData,
      series: [
        {
          type: 'pie',
          angleKey: 'allocation',
          calloutLabelKey: 'sector',
          calloutLabel: {
            color: styles.calloutLabelColor,
            fontFamily: styles.calloutLabelFontFamily,
            fontSize: styles.calloutLabelFontSize,
          },
          sectorLabelKey: 'allocation',
          sectorLabel: {
            color: styles.sectorLabelColor,
            fontWeight: styles.sectorLabelFontWeight,
            fontFamily: styles.sectorLabelFontFamily,
            fontSize: styles.sectorLabelFontSize,
            formatter: (params) => `${params.value}`,
          },
        },
      ],
      background: {
        fill: styles.backgroundColor,
      },
      height: styles.chartHeight,
      tooltip: {},
    } as AgChartOptions;
  }, [styles]);

  return <AgCharts options={chartOptions} />;
};

export default SectorAllocationChart;

import { useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';

export const useSectorAllocationChartStyles = () => {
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
    errorContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: 430,
    },
    emptyContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: 430,
    },
  };
};


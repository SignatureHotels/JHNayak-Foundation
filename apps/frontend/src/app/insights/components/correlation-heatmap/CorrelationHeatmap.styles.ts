import { useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCorrelationHeatmapStyles = () => {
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

export const useHeatmapRowStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    row: {
      display: 'grid',
      gridTemplateColumns: `${theme.spacing(10)} repeat(4, 1fr)`,
      gap: theme.spacing(0.5),
    },
    rowLabel: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-start',
      ...commonStyles.paddingLeft(1),
    },
  };
};

export const useHeatmapCellStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    getCell: (backgroundColor: string) => ({
      aspectRatio: '1',
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.borderRadius(0.5),
      minHeight: theme.spacing(7.5),
      backgroundColor,
    }),
    cellValue: {
      color: themeColors.black,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      fontFamily: theme.typography.fontFamily,
    },
  };
};

export const useColumnLabelsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    columnLabelsContainer: {
      display: 'grid',
      gridTemplateColumns: `${theme.spacing(10)} repeat(4, 1fr)`,
      gap: theme.spacing(0.5),
      ...commonStyles.mt(1),
    },
    emptyCell: {
      // Empty cell for alignment
    },
    columnLabel: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
  };
};

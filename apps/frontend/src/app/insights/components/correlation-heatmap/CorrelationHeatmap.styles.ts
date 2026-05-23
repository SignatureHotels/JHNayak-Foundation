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
      boxSizing: 'border-box' as const,
      width: '100%',
      [theme.breakpoints.down('md')]: {
        ...commonStyles.padding(1.5),
      },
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
      gridTemplateColumns: `${theme.spacing(10)} repeat(5, 1fr)`,
      gap: theme.spacing(0.5),
      [theme.breakpoints.down('md')]: {
        gridTemplateColumns: `${theme.spacing(8)} repeat(5, 1fr)`,
        gap: theme.spacing(0.25),
      },
    },
    rowLabel: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-start',
      ...commonStyles.paddingLeft(1),
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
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
      minHeight: theme.spacing(5),
      backgroundColor,
    }),
    cellValue: {
      color: themeColors.black,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
  };
};

export const useColumnLabelsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    columnLabelsContainer: {
      display: 'grid',
      gridTemplateColumns: `${theme.spacing(10)} repeat(5, 1fr)`,
      gap: theme.spacing(0.5),
      ...commonStyles.mt(1),
      [theme.breakpoints.down('md')]: {
        gridTemplateColumns: `${theme.spacing(8)} repeat(5, 1fr)`,
        gap: theme.spacing(0.25),
      },
    },
    emptyCell: {
      // Empty cell for alignment
    },
    columnLabel: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
  };
};

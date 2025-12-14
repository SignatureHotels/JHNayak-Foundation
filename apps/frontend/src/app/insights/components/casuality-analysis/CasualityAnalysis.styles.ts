import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS, ChartConfig } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCasualityAnalysisStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    mainContainer: {
      ...commonStyles.flexColumnGap(2),
      width: '100%',
      height: theme.spacing(52.25),
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.mt(2),
      // Fix for FadeWrapper's inner Box blocking flex layout
      '& > div': {
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      },
    },
    contentWrapper: {
      ...commonStyles.flexRowGap(2),
      flex: 1,
      minHeight: 0,
    },
    leftSection: {
      flex: 3,
      ...commonStyles.backgroundColor(themeColors.black),
      minHeight: 0,
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.flexColumnGap(0),
      // Fix for FadeWrapper's inner Box blocking flex layout
      '& > div': {
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      },
    },
    rightSection: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      minHeight: 0,
      minWidth: theme.spacing(35),
      maxWidth: theme.spacing(43.75),
    },
  };
};

export const useDriverAnalysisCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    rightCard: {
      flex: 1,
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: 0,
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      // Fix for FadeWrapper's inner Box blocking flex layout
      '& > div': {
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      },
    },
    listContainer: {
      ...commonStyles.flexColumnGap(1.5),
    },
  };
};

export const useUpcomingEventsCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    rightCard: {
      flex: 1,
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: 0,
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      // Fix for FadeWrapper's inner Box blocking flex layout
      '& > div': {
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      },
    },
    listContainer: {
      ...commonStyles.flexColumnGap(1.5),
    },
  };
};

export const useCasualityChartLegendStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    legendContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.mt(1),
      flexWrap: 'wrap' as const,
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    legendLine: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
    },
    legendLabel: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
    },
    legendLineCausality1: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.CASUALITY_CHART.CAUSALITY_1_COLOR,
    },
    legendLineCausality2: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.CASUALITY_CHART.CAUSALITY_2_COLOR,
    },
    legendLineCausality3: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.CASUALITY_CHART.CAUSALITY_3_COLOR,
    },
    checkbox: {
      color: themeColors.white,
      '&.Mui-checked': {
        color: themeColors.white,
      },
      '& .MuiSvgIcon-root': {
        color: themeColors.white,
        backgroundColor: themeColors.grey1,
        ...commonStyles.borderRadius(0.5),
      },
      '&.Mui-checked .MuiSvgIcon-root': {
        backgroundColor: themeColors.white,
        color: themeColors.black,
      },
    },
    checkboxLabel: {
      '& .MuiFormControlLabel-label': {
        color: themeColors.white,
        // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      },
    },
  };
};

export const useListItemStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    listItem: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignStart,
      width: '100%',
    },
    bullet: {
      width: theme.spacing(0.75),
      height: theme.spacing(0.75),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(themeColors.white),
      ...commonStyles.mt(0.75),
      flexShrink: 0,
    },
    itemContent: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minWidth: 0,
      position: 'relative' as const,
    },
    itemTitle: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      lineHeight: 1.4,
      ...commonStyles.mb(0.5),
    },
    itemDateTime: {
      color: alpha(themeColors.white, 0.7),
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      alignSelf: 'flex-end',
      textAlign: 'right' as const,
    },
  };
};

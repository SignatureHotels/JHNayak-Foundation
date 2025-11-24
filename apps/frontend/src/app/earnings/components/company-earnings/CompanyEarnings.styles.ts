import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useStockHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignStart,
      ...commonStyles.mb(1),
    },
    leftSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignStart,
    },
    getTickerSquare: (backgroundColor: string) => ({
      width: theme.spacing(6),
      height: theme.spacing(6),
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      fontWeight: (theme.typography.h6.fontWeight || 700) as number,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      color: themeColors.white,
      backgroundColor,
      flexShrink: 0,
    }),
    infoContainer: {
      ...commonStyles.flexColumnGap(0.5),
    },
    tickerText: {
      color: themeColors.lightBlue,
      fontSize: theme.typography.h5.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight as number,
    },
    companyNameText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    priceContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mt(0.5),
    },
    priceText: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
    },
    getPriceChangeText: (isPositive: boolean) => ({
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      color: isPositive
        ? COMPONENT_COLORS.PRICE_POSITIVE
        : COMPONENT_COLORS.PRICE_NEGATIVE,
    }),
    closeButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
      },
    },
  };
};

export const usePreviousEarningsListStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
      ...commonStyles.mb(1),
    },
    earningsList: {
      ...commonStyles.flexColumnGap(1.5),
    },
    earningsCard: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      display: 'grid',
      gridTemplateColumns: 'auto auto 1fr 1fr',
      gap: theme.spacing(2),
      ...commonStyles.flexAlignStart,
    },
    column1: {
      ...commonStyles.flexColumnGap(0.5),
      minWidth: '100px',
    },
    quarterText: {
      color: themeColors.lightBlue,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
    },
    dateText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    column2: {
      ...commonStyles.flexColumnGap(0.75),
      ...commonStyles.flexAlignStart,
      minWidth: '120px',
    },
    getBeatChip: (isPositive: boolean) => ({
      ...commonStyles.backgroundColor(
        isPositive
          ? alpha(COMPONENT_COLORS.PRICE_POSITIVE, 0.2)
          : alpha(COMPONENT_COLORS.PRICE_NEGATIVE, 0.2)
      ),
      color: isPositive
        ? COMPONENT_COLORS.PRICE_POSITIVE
        : COMPONENT_COLORS.PRICE_NEGATIVE,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight as number,
      height: '24px',
      border: `1px solid ${
        isPositive
          ? alpha(COMPONENT_COLORS.PRICE_POSITIVE, 0.3)
          : alpha(COMPONENT_COLORS.PRICE_NEGATIVE, 0.3)
      }`,
      '& .MuiChip-label': {
        ...commonStyles.paddingX(1),
        ...commonStyles.paddingY(0),
      },
    }),
    column3: {
      ...commonStyles.flexColumnGap(0.75),
      ...commonStyles.flexAlignStart,
    },
    column4: {
      ...commonStyles.flexColumnGap(0.75),
      ...commonStyles.flexAlignStart,
    },
    metricColumn: {
      ...commonStyles.flexColumnGap(0.75),
    },
    metricLabel: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    metricValue: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
  };
};

export const useCompanyEarningModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    dialog: {
      '& .MuiBackdrop-root': {
        ...commonStyles.backgroundColor(alpha(themeColors.black, 0.94)),
      },
      '& .MuiDialog-container': {
        justifyContent: 'flex-end',
        alignItems: 'stretch',
      },
    },
    dialogPaper: {
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      width: '600px',
      maxWidth: '600px',
      height: '100vh',
      maxHeight: '100vh',
      margin: 0,
      borderRadius: 0,
      borderLeft: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    content: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(3),
      ...commonStyles.flexColumnGap(0),
      overflowY: 'auto',
      height: '100%',
    },
    separator: {
      width: '100%',
      height: '1px',
      backgroundImage: `repeating-linear-gradient(to right, ${alpha(
        themeColors.lightBlue,
        0.5
      )} 0px, ${alpha(
        themeColors.lightBlue,
        0.5
      )} 2px, transparent 2px, transparent 4px)`,
      ...commonStyles.my(2),
    },
    watchButtonContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1),
    },
    watchButton: {
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN),
      color: themeColors.white,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight as number,
      border: 'none',
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      justifyContent: 'center',
      '&:hover': {
        ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN_HOVER),
      },
    },
    aiChip: {
      ...commonStyles.backgroundColor(themeColors.white),
      color: COMPONENT_COLORS.BUTTON_CYAN,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      height: '24px',
      fontWeight: theme.typography.button.fontWeight as number,
      '& .MuiChip-label': {
        ...commonStyles.paddingX(1),
        ...commonStyles.paddingY(0),
      },
    },
  };
};

export const useCurrentEarningsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(1.5),
    },
    headerContainer: {
      ...commonStyles.flexColumnGap(0.5),
      ...commonStyles.mb(1),
    },
    titleText: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight as number,
    },
    dateText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    cardLayout: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(1.5),
    },
    metricsContainer: {
      ...commonStyles.flexColumnGap(1.5),
    },
    metricRow: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    metricLabel: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      minWidth: '40px',
    },
    metricValuesContainer: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      ...commonStyles.flexJustifyBetween,
    },
    estimateValue: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    actualValue: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    beatPercent: {
      color: COMPONENT_COLORS.PRICE_POSITIVE,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    transcriptButton: {
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN),
      color: themeColors.white,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.25),
      textTransform: 'none' as const,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight as number,
      border: 'none',
      width: '100%',
      ...commonStyles.mt(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN_HOVER),
      },
    },
  };
};

export const useEarningsForecastStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardLayout: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    container: {
      ...commonStyles.flexColumnGap(1),
    },
    titleText: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
    },
    dateText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    separator: {
      width: '100%',
      height: '1px',
      ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
      ...commonStyles.my(1),
    },
    estimatesContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.mt(1),
    },
    estimateButton: {
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN),
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      border: 'none',
      flex: 1,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    estimateValue: {
      color: themeColors.black,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight as number,
    },
  };
};

export const useChartSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.mb(1),
    },
    headerContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
    },
    legendContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    getLegendDot: (backgroundColor: string) => ({
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(backgroundColor),
    }),
    legendText: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
    },
    showEstimatesButton: {
      ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.2)),
      color: themeColors.white,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(0.75),
      textTransform: 'none' as const,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight as number,
      border: `1px solid ${alpha(themeColors.lightBlue, 0.3)}`,
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.3)),
      },
    },
  };
};


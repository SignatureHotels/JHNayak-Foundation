import { useTheme } from '@mui/material';
import { COMPONENT_COLORS, ChartConfig } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useInsightsChartStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    cardContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      height: `${ChartConfig.RSI_CHART.HEIGHT}px`,
      ...commonStyles.flexColumnGap(0),
      width: '100%',
    },
    headerContainer: {
      width: '100%',
      flexShrink: 0,
    },
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.flexRowGap(0),
      alignItems: 'stretch',
      justifyContent: 'stretch',
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(0),
      position: 'relative' as const,
      '& > div': {
        width: '100%',
        height: '100%',
      },
    },
  };
};

export const useChartHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
      flexWrap: 'wrap' as const,
    },
    titleContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    titleText: {
      color: themeColors.lightBlue,
      fontSize: (theme.typography.h6.fontSize || '16px') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      fontFamily: theme.typography.fontFamily,
      lineHeight: 1.5,
    },
    checkboxesContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap' as const,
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
        fontSize: (theme.typography.body2.fontSize || '14px') as string,
        fontWeight: (theme.typography.body2.fontWeight || 400) as number,
        fontFamily: theme.typography.fontFamily,
      },
    },
  };
};

export const useChartLegendStyles = () => {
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
      height: '2px',
    },
    legendLabel: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
    },
    legendLineForex: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.FOREX_COLOR,
    },
    legendLineHSI: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.HSI_COLOR,
    },
    legendLinePeer: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.PEER_COLOR,
    },
    legendLineMarketIndex: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR,
    },
  };
};

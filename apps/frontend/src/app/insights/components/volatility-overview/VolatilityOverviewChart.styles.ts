import { alpha, useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS, ChartConfig } from '../../utils/constants';

export const useVolatilityOverviewChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(1.5),
      width: '100%',
    },
    cardContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      height: `${ChartConfig.VOLATILITY_CHART.HEIGHT}px`,
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      boxSizing: 'border-box' as const,
      [theme.breakpoints.down('md')]: {
        ...commonStyles.padding(1.5),
        height: 'auto',
        minHeight: `${ChartConfig.VOLATILITY_CHART.HEIGHT * 0.8}px`,
      },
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
      // Allow absolute positioned tooltip container from ECharts to overlay
      overflow: 'visible',
      '& > div': {
        width: '100%',
        height: '100%',
      },
    },
  };
};

export const useVolatilityChartHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    chartHeader: {
      display: 'flex',
      flexDirection: 'row' as const,
      gap: theme.spacing(2),
      justifyContent: 'space-between',
      alignItems: 'center',
      ...commonStyles.mb(2),
      [theme.breakpoints.down('md')]: {
        flexDirection: 'column' as const,
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
      },
    },
    rsiTitle: {
      color: themeColors.red,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
    },
    buttonGroup: {
      display: 'flex',
      flexDirection: 'row' as const,
      gap: theme.spacing(1),
      flexWrap: 'wrap' as const,
      [theme.breakpoints.down('md')]: {
        width: '100%',
        justifyContent: 'flex-start',
      },
    },
    button: {
      textTransform: 'none' as const,
      borderRadius: 999,
      padding: theme.spacing(0.75, 2.5),
      minWidth: theme.spacing(14),
      borderColor: 'transparent',
        color: themeColors.white,
        backgroundColor: themeColors.grey1,
      boxShadow: 'none',
      '&:hover': {
        backgroundColor: alpha(themeColors.grey1, 0.8),
        boxShadow: 'none',
      },
    },
    buttonActive: {
      textTransform: 'none' as const,
      borderRadius: 999,
      padding: theme.spacing(0.75, 2.5),
      minWidth: theme.spacing(14),
      borderColor: 'transparent',
        color: themeColors.white,
      backgroundColor: '#00bcd4',
      boxShadow: 'none',
      '&:hover': {
        backgroundColor: alpha('#00bcd4', 0.9),
        boxShadow: 'none',
      },
    },
  };
};

export const useVolatilityChartLegendStyles = () => {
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
    legendLine30Days: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR,
    },
    legendLine60Days: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR,
    },
    legendLine90Days: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_90_COLOR,
    },
    legendLinePrice: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.VOLATILITY_CHART.PRICE_COLOR,
    },
    legendLineVolatility: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR,
    },
  };
};


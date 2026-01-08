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
      height: 'auto', // Allow card to grow with content
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      boxSizing: 'border-box' as const,
      [theme.breakpoints.down('md')]: {
        ...commonStyles.padding(1.5),
        height: 'auto',
      },
    },
    headerContainer: {
      width: '100%',
      flexShrink: 0,
    },
    chartContainer: {
      width: '100%',
      height: theme.spacing(44), // Fixed height ~352px for the chart area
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
    periodButtonContainer: {
      marginLeft: 'auto',
      display: 'flex',
      gap: theme.spacing(1),
    },
    periodButton: {
      textTransform: 'none' as const,
      fontSize: '0.75rem',
      padding: theme.spacing(0.5, 1.5),
      borderRadius: theme.spacing(0.5),
      minWidth: 'unset',
      color: themeColors.white,
      backgroundColor: 'transparent',
      border: '1px solid rgba(255,255,255,0.2)',
      fontWeight: 400,
      transition: 'all 0.2s ease-in-out',
      '&:hover': {
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderColor: 'rgba(255,255,255,0.3)',
      },
    },
    periodButtonActive: {
      color: themeColors.black,
      backgroundColor: themeColors.white,
      borderColor: themeColors.white,
      fontWeight: 600,
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.9),
        borderColor: themeColors.white,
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


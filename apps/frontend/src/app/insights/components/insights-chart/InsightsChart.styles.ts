import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS, ChartConfig } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useInsightsChartStyles = () => {
  const theme = useTheme();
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
      boxSizing: 'border-box' as const,
      [theme.breakpoints.down('md')]: {
        ...commonStyles.padding(1.5),
        height: 'auto',
        minHeight: `${ChartConfig.RSI_CHART.HEIGHT * 0.85}px`,
      },
    },
    headerContainer: {
      width: '100%',
      flexShrink: 0,
    },
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 450, // Increased minimum height for better chart visibility
      ...commonStyles.flexRowGap(0),
      alignItems: 'stretch',
      justifyContent: 'stretch',
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(0),
      position: 'relative' as const,
      '& > div': {
        width: '100%',
        height: '100%',
        minHeight: '450px', // Ensure ECharts container has minimum height
      },
    },
  };
};

export const useChartHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerContainer: {
      display: 'flex',
      flexDirection: 'row' as const,
      gap: theme.spacing(2),
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%',
      flexWrap: 'wrap' as const,
      [theme.breakpoints.down('md')]: {
        flexDirection: 'column' as const,
        alignItems: 'flex-start',
        gap: theme.spacing(1.5),
      },
    },
    titleContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    timeframeSelect: {
      marginLeft: commonStyles.spacing ? commonStyles.spacing(1) : undefined,
      minWidth: '120px',
      '.MuiOutlinedInput-input': {
        padding: '6px 8px',
      },
      '.MuiSelect-select': {
        color: themeColors.white,
      },
    },
    titleText: {
      color: themeColors.lightBlue,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="h6"
      lineHeight: 1.5,
    },
    buttonsContainer: {
      display: 'flex',
      flexDirection: 'row' as const,
      gap: theme.spacing(1),
      alignItems: 'center',
      marginLeft: 'auto',
      flexWrap: 'wrap' as const,
      [theme.breakpoints.down('md')]: {
        marginLeft: 0,
        width: '100%',
        justifyContent: 'flex-start',
      },
    },
    filterButton: (isActive: boolean) => ({
      minWidth: 'auto',
      padding: theme.spacing(0.75, 1.5),
      fontSize: '12px',
      fontWeight: 500,
      textTransform: 'none' as const,
      borderRadius: theme.spacing(1),
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      border: `1px solid ${alpha(themeColors.white, 0.3)}`,
      ...(isActive
        ? {
            backgroundColor: themeColors.white,
            color: themeColors.black,
            borderColor: themeColors.white,
            boxShadow: `0 2px 8px ${alpha(themeColors.white, 0.3)}`,
            '&:hover': {
              backgroundColor: alpha(themeColors.white, 0.9),
              transform: 'translateY(-1px)',
              boxShadow: `0 4px 12px ${alpha(themeColors.white, 0.4)}`,
            },
          }
        : {
            backgroundColor: 'transparent',
            color: themeColors.white,
            '&:hover': {
              backgroundColor: alpha(themeColors.white, 0.1),
              borderColor: alpha(themeColors.white, 0.5),
              transform: 'translateY(-1px)',
            },
          }),
      '&:active': {
        transform: 'translateY(0px)',
      },
    }),
  } as {
    headerContainer: Record<string, unknown>;
    titleContainer: Record<string, unknown>;
    timeframeSelect: Record<string, unknown>;
    titleText: Record<string, unknown>;
    buttonsContainer: Record<string, unknown>;
    filterButton: (isActive: boolean) => Record<string, unknown>;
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
      height: theme.spacing(0.25),
    },
    legendLabel: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
    },
    legendLineForex: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.RSI_CHART.FOREX_COLOR,
    },
    legendLineHSI: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.RSI_CHART.HSI_COLOR,
    },
    legendLinePeer: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.RSI_CHART.PEER_COLOR,
    },
    legendLineMarketIndex: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR,
    },
    legendLinePrice: {
      width: theme.spacing(2.5),
      height: theme.spacing(0.25),
      backgroundColor: ChartConfig.RSI_CHART.MARKET_INDEX_COLOR,
    },
  };
};

import { useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS, ChartConfig } from '../../utils/constants';

export const useVolatilityOverviewChartStyles = () => {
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

export const useVolatilityChartHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    chartHeader: {
      ...commonStyles.flexRowGap(0),
      justifyContent: 'flex-end',
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(2),
    },
    checkboxesContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap' as const,
    },
    rsiTitle: {
      color: themeColors.red,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      ...commonStyles.mr(35),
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
      height: '2px',
    },
    legendLabel: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
    },
    legendLine30Days: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_30_COLOR,
    },
    legendLine60Days: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_60_COLOR,
    },
    legendLine90Days: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.VOLATILITY_90_COLOR,
    },
    legendLinePrice: {
      width: theme.spacing(2.5),
      height: '2px',
      backgroundColor: ChartConfig.VOLATILITY_CHART.PRICE_COLOR,
    },
  };
};

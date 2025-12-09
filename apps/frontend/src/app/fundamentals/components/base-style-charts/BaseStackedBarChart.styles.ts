import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useBaseStackedBarChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
      boxSizing: 'border-box',
    },
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(0),
      ...commonStyles.paddingBottom(0.5),
      flexShrink: 0,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    title: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h5"
      lineHeight: 1.25,
    },
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.flexAlignCenter,
      justifyContent: 'stretch',
      padding: theme.spacing(1, 0),
      '& > div': {
        width: '100%',
        height: '100%',
      },
    },
    legend: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.paddingTop(0),
      marginBottom: theme.spacing(2),
      // fontSize handled by Typography variant="body2"
      color: themeColors.white,
      
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    legendColor: {
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      ...commonStyles.borderRadius(0.25),
    },
    legendColorCash: (cashColor: string) => ({
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      ...commonStyles.borderRadius(0.25),
      backgroundColor: cashColor,
    }),
    legendColorDebt: (debtColor: string) => ({
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      ...commonStyles.borderRadius(0.25),
      backgroundColor: debtColor,
    }),
    legendText: {
      // fontSize handled by Typography variant="body2"
      color: themeColors.white,
    },
    legendTextDebt: {
      // fontSize handled by Typography variant="body2"
      color: themeColors.green,
    },
    legendSeparator: {
      // fontSize handled by Typography variant="body2"
      color: themeColors.white,
    },
  };
};


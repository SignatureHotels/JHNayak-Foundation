import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useProjectionChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      backgroundColor: themeColors.black,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(3),
      display: 'flex',
      flexDirection: 'column',
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h4.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h4.fontWeight as number,
      lineHeight: 1.25,
      ...commonStyles.mb(0.5),
    },
    subtitle: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      lineHeight: 1.5,
      ...commonStyles.mb(3),
      ...commonStyles.mt(1.5),
    },
    metricsContainer: {
      ...commonStyles.flexRowGap(4),
      ...commonStyles.mb(3),
    },
    metric: {
      ...commonStyles.flexColumnGap(0.5),
    },
    metricLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      lineHeight: 1.5,
    },
    metricValue: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
      lineHeight: 1.5,
    },
    chartContainer: {
      width: '100%',
    },
  };
};


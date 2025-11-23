import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { CHART_COLORS } from '../../utils/constants';

export const useGrowthChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    container: {
      ...commonStyles.mt(3),
    },
    title: {
      ...commonStyles.mb(2),
    },
    chartWrapper: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignEnd,
      width: 'fit-content',
      maxWidth: '70%',
    },
    yAxis: {
      ...commonStyles.flexColumnGap(0),
      justifyContent: 'space-between',
      height: '200px',
      ...commonStyles.paddingBottom(3),
      minWidth: theme.spacing(4),
    },
    yAxisLabel: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
    },
    chartContainer: {
      position: 'relative' as const,
      height: '200px',
      ...commonStyles.paddingY(2),
      ...commonStyles.paddingX(0),
      width: 'auto',
      minWidth: '300px',
    },
    gridLines: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: '100%',
      height: '100%',
    },
    getGridLine: (position: number) => ({
      position: 'absolute' as const,
      top: `${position}%`,
      left: 0,
      right: 0,
      height: '1px',
      borderTop: `1px dashed ${alpha(themeColors.white, 0.2)}`,
    }),
    barsContainer: {
      position: 'relative' as const,
      ...commonStyles.flexRowGap(2.5),
      ...commonStyles.flexAlignEnd,
      height: '100%',
      width: '100%',
      zIndex: 1,
    },
    barWrapper: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      height: '100%',
      justifyContent: 'flex-end',
      width: '60px',
      position: 'relative' as const,
    },
    getBar: (height: number) => ({
      width: '100%',
      height: `${height}%`,
      ...commonStyles.backgroundColor(CHART_COLORS.primary),
      ...commonStyles.borderRadius(0.5),
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
      minHeight: '20px',
      transition: 'height 0.3s ease',
    }),
    valueLabel: {
      color: themeColors.white,
      position: 'absolute' as const,
      ...commonStyles.mb(0.5),
      whiteSpace: 'nowrap' as const,
      fontSize: '10px',
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
    },
    getValueLabelPosition: (labelPosition: number) => ({
      bottom: `${labelPosition}%`,
    }),
    yearLabel: {
      ...commonStyles.mt(0.5),
      color: themeColors.white,
      fontSize: '10px',
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
    },
    titleText: {
      fontSize: theme.typography.h5.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight as number,
      color: themeColors.white,
    },
  };
};


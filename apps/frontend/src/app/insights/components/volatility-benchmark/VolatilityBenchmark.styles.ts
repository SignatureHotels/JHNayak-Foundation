import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS } from '../../utils/constants';

export const useVolatilityBenchmarkStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      flex: 1,
      minHeight: 0,
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
    },
    description: {
      color: alpha(themeColors.white, 0.7),
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      ...commonStyles.mb(2),
      ...commonStyles.mt(2),
      lineHeight: 1.5,
    },
    barsContainer: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.mb(2),
      ...commonStyles.mt(3),
    },
  };
};

export const useBenchmarkBarStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    barRow: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    barLabel: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      minWidth: theme.spacing(12.5),
    },
    barContainer: {
      flex: 1,
      ...commonStyles.flexRowGap(0),
      height: theme.spacing(6.25),
      ...commonStyles.borderRadius(0.5),
      overflow: 'hidden',
    },
    volatilitySegment: {
      ...commonStyles.backgroundColor(themeColors.green),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-start',
    },
    getVolatilitySegment: (widthPercent: number) => ({
      ...commonStyles.backgroundColor(themeColors.green),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-start',
      width: `${widthPercent}%`,
    }),
    remainingSegment: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      position: 'relative' as const,
    },
    getRemainingSegment: (widthPercent: number) => ({
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      position: 'relative' as const,
      width: `${widthPercent}%`,
    }),
    multiplierText: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
    },
  };
};

export const useUpdateFooterStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    footer: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-end',
    },
    updateIndicator: {
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.5)),
      ...commonStyles.mt(3),
    },
    updateText: {
      color: alpha(themeColors.lightBlue, 0.5),
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      ...commonStyles.mt(3),
    },
  };
};

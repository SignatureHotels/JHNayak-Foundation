import { useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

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
    remainingSegment: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      position: 'relative' as const,
    },
    multiplierText: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
    },
  };
};


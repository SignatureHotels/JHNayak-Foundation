import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useAlertCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    alertItem: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.paddingY(1.5),
    },
    alertHeader: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1),
    },
    priorityContainer: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    priorityDot: {
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
    },
    priorityText: {
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
    },
    source: {
      color: alpha(themeColors.white, 0.7),
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
    },
    headline: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      lineHeight: 1.5,
      ...commonStyles.mb(1),
    },
    alertFooter: {
      ...commonStyles.flexRowGap(0),
      justifyContent: 'flex-end',
    },
    date: {
      color: alpha(themeColors.white, 0.7),
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
    },
  };
};


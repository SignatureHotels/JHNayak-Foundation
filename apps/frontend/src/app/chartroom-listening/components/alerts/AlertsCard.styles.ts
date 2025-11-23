import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAlertsCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    alertItem: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignStart,
      padding: theme.spacing(1.5, 2),
    },
    alertIconCircle: {
      ...commonStyles.flexAlignCenter,
      width: theme.spacing(3),
      height: theme.spacing(3),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(themeColors.grey1),
      flexShrink: 0,
    },
    alertMessage: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '13px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      lineHeight: 1.4,
      flex: 1,
      minWidth: 0,
    },
  };
};


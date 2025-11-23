import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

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


import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAlertsCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      width: '100%',
    },
    headerStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyBetween,
    },
    titleStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mt(1),
    },
    iconContainer: {
      width: theme.spacing(3.125), // 25px = 3.125 * 8px
    },
    iconColor: themeColors.red,
  };
};


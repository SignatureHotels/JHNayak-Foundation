import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAlertsStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      height: '100%',
    },
    headerStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    iconColor: themeColors.white,
    alertsList: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.paddingTop(2),
    },
  };
};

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

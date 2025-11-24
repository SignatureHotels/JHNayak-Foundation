import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useNewsStyles = () => {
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
    newsList: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.paddingTop(2),
    },
  };
};

export const useNewsCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignStart,
      width: '100%',
    },
    iconContainer: {
      width: theme.spacing(3.5),
    },
    textContainer: {
      ...commonStyles.flexColumnGap(1),
      width: `calc(100% - ${theme.spacing(3.5)})`,
    },
    sourceText: {
      ...commonStyles.mt(0.5),
    },
  };
};

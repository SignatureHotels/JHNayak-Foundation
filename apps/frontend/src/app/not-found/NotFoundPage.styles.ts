import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useNotFoundPageStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      minHeight: '100vh',
      ...commonStyles.backgroundColor(themeColors.black),
      color: themeColors.white,
      ...commonStyles.padding(4),
    },
    title: {
      // fontSize and fontWeight handled by Typography variant="h1"
      ...commonStyles.mb(2),
    },
    subtitle: {
      ...commonStyles.mb(2),
    },
    description: {
      ...commonStyles.mb(4),
      opacity: 0.7,
    },
    button: {
      ...commonStyles.backgroundColor(themeColors.lightBlue),
      color: themeColors.white,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.lightBlue),
        opacity: 0.9,
      },
    },
  };
};


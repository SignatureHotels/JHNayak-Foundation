import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useNewsPageStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      minHeight: '100vh',
      ...commonStyles.paddingY(0.5),
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(2),
    },
  };
};

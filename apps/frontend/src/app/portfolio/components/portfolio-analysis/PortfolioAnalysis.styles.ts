import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const usePortfolioAnalysisStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    cardLayout: {
      ...commonStyles.mt(3),
    },
    updatedText: {
      ...commonStyles.flexRowGap(0.1),
      ...commonStyles.flexAlignCenter,
    },
    iconColor: themeColors.green,
    gridContainer: {
      ...commonStyles.paddingTop(3),
    },
  };
};


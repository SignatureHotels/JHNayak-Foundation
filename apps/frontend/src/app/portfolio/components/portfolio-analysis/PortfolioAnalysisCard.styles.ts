import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const usePortfolioAnalysisCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(),
    },
    headerContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignStart,
    },
    titleContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.paddingBottom(2),
      ...commonStyles.flexAlignCenter,
    },
    iconButton: {
      color: themeColors.white,
    },
    iconColor: themeColors.white,
    contentText: {
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight,
      color: themeColors.white,
    },
  };
};


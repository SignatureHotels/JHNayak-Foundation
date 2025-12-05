import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const usePortfolioCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyBetween,
    },
    content: {
      ...commonStyles.paddingTop(2),
    },
    titleText: {
      fontWeight: (theme.typography.h3.fontWeight as number) || 400,
      fontSize: theme.typography.h3.fontSize as string,
      fontFamily: theme.typography.fontFamily,
    },
    contentText: {
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
    },
    subtextText: {
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
  };
};

export const usePortfolioCardFlexStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    gridContainer: {
      ...commonStyles.mt(3),
    },
    subtextText: {
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    titleSubtextStack: {
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
    },
  };
};

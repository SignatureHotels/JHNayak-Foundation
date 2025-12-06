import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const usePortfolioAnalysisStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    cardLayout: {
      ...commonStyles.mt(3),
      display: 'flex',
      flexDirection: 'column',
    },
    updatedText: {
      ...commonStyles.flexRowGap(0.1),
      ...commonStyles.flexAlignCenter,
    },
    iconColor: themeColors.green,
    gridContainer: {
      ...commonStyles.paddingTop(3),
      alignItems: 'stretch', // Make both cards same height
      '& > .MuiGrid-item': {
        display: 'flex',
        flexDirection: 'column',
      },
    },
    errorContainer: {
      ...commonStyles.padding(2),
    },
  };
};

export const usePortfolioAnalysisCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(),
      display: 'flex',
      flexDirection: 'column',
      minHeight: 'fit-content', // Allow card to grow with content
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
    successColor: themeColors.green,
    contentContainer: {
      ...commonStyles.mt(2),
      position: 'relative' as const,
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
    },
    pointsList: {
      ...commonStyles.flexColumnGap(2),
      width: '100%',
    },
    pointItem: {
      ...commonStyles.paddingBottom(2),
      paddingTop: theme.spacing(1.5),
      borderBottom: `1px solid ${themeColors.grey}`,
      '&:last-child': {
        borderBottom: 'none',
      },
      '&:first-of-type': {
        paddingTop: 0,
      },
      lineHeight: 1.6,
    },
    contentText: {
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body1"
      color: themeColors.white,
      lineHeight: 1.6,
    },
    boldContentText: {
      // fontSize, fontFamily handled by Typography variant="body1"
      color: themeColors.white,
      fontWeight: 'bold',
      lineHeight: 1.6,
    },
    showMoreContainer: {
      ...commonStyles.mt(2),
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    showMoreButton: {
      color: themeColors.lightBlue,
      textTransform: 'none',
      fontSize: theme.typography.body2.fontSize as string,
      '&:hover': {
        backgroundColor: 'rgba(79, 195, 247, 0.1)',
      },
    },
    boldText: {
      fontWeight: 'bold',
    },
  };
};

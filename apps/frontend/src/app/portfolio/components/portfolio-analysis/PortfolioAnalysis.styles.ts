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
      height: 'fit-content',
      minHeight: 'fit-content',
      ...commonStyles.paddingBottom(8), // Ensure extra space at bottom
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
      height: '100%', // Ensure card fills the grid item height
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
      flex: 1, // Allow content container to fill remaining space
      minHeight: 0, // Crucial for flex scrolling
    },
    pointsList: {
      ...commonStyles.flexColumnGap(2),
      width: '100%',
      maxHeight: theme.spacing(60), // Limit height (~480px)
      overflowY: 'auto', // Enable scrolling
      paddingRight: theme.spacing(1), // Space for scrollbar
      // Custom Scrollbar
      '&::-webkit-scrollbar': {
        width: '6px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: themeColors.grey3,
        borderRadius: '3px',
      },
      '&::-webkit-scrollbar-thumb:hover': {
        backgroundColor: themeColors.grey2,
      },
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

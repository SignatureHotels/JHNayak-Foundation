import { useTheme } from '@mui/material';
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
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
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
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
    },
    pointsList: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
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
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
      color: themeColors.white,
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

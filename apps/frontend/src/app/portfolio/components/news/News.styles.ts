import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useNewsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    },
    headerStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
      ...commonStyles.paddingBottom(2),
    },
    iconColor: themeColors.white,
    newsList: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.paddingTop(2),
      flex: 1,
      overflowY: 'auto',
      overflowX: 'hidden',
      minHeight: 0, // Important for flex children to allow scrolling
      // Hide scrollbar for Chrome, Safari and Opera
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      // Hide scrollbar for IE, Edge and Firefox
      msOverflowStyle: 'none',
      scrollbarWidth: 'none',
    },
    errorContainer: {
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyCenter,
      ...commonStyles.padding(2),
    },
    emptyContainer: {
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyCenter,
      ...commonStyles.padding(2),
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
      position: 'relative' as const,
    },
    iconContainer: {
      width: theme.spacing(3.5),
      flexShrink: 0,
    },
    textContainer: {
      ...commonStyles.flexColumnGap(1),
      flex: 1,
      minWidth: 0, // Allows text to shrink and wrap
    },
    headlineRow: {
      width: '100%',
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignStart,
      ...commonStyles.flexJustifyBetween,
    },
    headlineText: {
      flex: 1,
      minWidth: 0,
    },
    headlineDate: {
      flexShrink: 0,
      whiteSpace: 'nowrap',
      marginTop: theme.spacing(0.125),
    },
    sourceText: {
      ...commonStyles.mt(0.5),
    },
    linkButton: {
      flexShrink: 0,
      padding: theme.spacing(0.5),
      color: themeColors.lightBlue,
      '&:hover': {
        backgroundColor: 'rgba(79, 195, 247, 0.1)',
      },
    },
    linkButtonColor: themeColors.lightBlue,
  };
};

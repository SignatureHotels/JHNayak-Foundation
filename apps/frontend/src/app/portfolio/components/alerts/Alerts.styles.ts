import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAlertsStyles = () => {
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
    alertsList: {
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

export const useAlertsCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      width: '100%',
    },
    headerStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyBetween,
    },
    titleStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mt(1),
    },
    iconContainer: {
      width: theme.spacing(3.125), // 25px = 3.125 * 8px
    },
    iconColor: themeColors.red,
  };
};

import { useTheme, alpha } from '@mui/material';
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
      ...commonStyles.flexJustifyBetween,
      flexShrink: 0,
      ...commonStyles.paddingBottom(2),
    },
    headerTitleStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      minWidth: 0,
    },
    sourceTypeControl: {
      minWidth: 220,
      flexShrink: 0,
    },
    sourceTypeSelect: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      height: theme.spacing(4),
      backgroundColor: 'rgba(255, 255, 255, 0.04)',
      borderRadius: theme.spacing(0.75),
      '& .MuiSelect-select': {
        padding: theme.spacing(0.75, 3.5, 0.75, 1.25),
      },
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: 'rgba(255, 255, 255, 0.16)',
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: themeColors.lightBlue,
      },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: themeColors.lightBlue,
      },
      '& .MuiSvgIcon-root': {
        color: themeColors.white,
      },
    },
    sourceTypeMenu: {
      backgroundColor: themeColors.grey1,
      color: themeColors.white,
      border: '1px solid rgba(255, 255, 255, 0.12)',
      '& .MuiMenuItem-root': {
        fontSize: theme.typography.body2.fontSize,
      },
      '& .Mui-selected': {
        backgroundColor: 'rgba(79, 195, 247, 0.16)',
      },
      '& .MuiMenuItem-root:hover': {
        backgroundColor: 'rgba(79, 195, 247, 0.12)',
      },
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
    description: {
      color: themeColors.textSecondary,
      lineHeight: 1.4,
      overflowWrap: 'anywhere' as const,
      marginTop: theme.spacing(0.5),
      marginBottom: theme.spacing(0.5),
    },
    descriptionLink: {
      color: themeColors.lightBlue,
      textDecoration: 'underline',
      textUnderlineOffset: theme.spacing(0.25),
      '&:hover': {
        color: alpha(themeColors.lightBlue, 0.82),
      },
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

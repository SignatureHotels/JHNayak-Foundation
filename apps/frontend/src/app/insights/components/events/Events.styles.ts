import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS } from '../../utils/constants';

export const useEventsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.backgroundColor(themeColors.black),
      flex: 1,
      minHeight: 0,
      width: '100%',
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.mt(3),
      boxSizing: 'border-box' as const,
      [theme.breakpoints.down('md')]: {
        ...commonStyles.padding(1.5),
        height: 'auto',
        ...commonStyles.mt(2),
      },
    },
    contentWrapper: {
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      maxHeight: theme.spacing(110),
      overflow: 'hidden',
      [theme.breakpoints.down('md')]: {
        maxHeight: 'none',
        height: 'auto',
      },
    },
    divider: {
      height: theme.spacing(0.125),
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BORDER_DEFAULT),
      ...commonStyles.my(2),
      flexShrink: 0, // Prevent divider from shrinking
    },
    eventsList: {
      ...commonStyles.flexColumnGap(2),
      flex: 1, // Take remaining space
      minHeight: 0, // Enable scrolling in flex child
      overflowY: 'auto', // Enable scrolling
      // Hide scrollbar for Chrome, Safari and Opera
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      // Hide scrollbar for IE, Edge and Firefox
      scrollbarWidth: 'none' as const, // Firefox
      msOverflowStyle: 'none' as const, // IE and Edge
    },
    statusText: {
      color: alpha(themeColors.white, 0.7),
      textAlign: 'left' as const,
    },
    headerIconButton: {
      color: alpha(themeColors.white, 0.82),
      width: theme.spacing(4.5),
      height: theme.spacing(4.5),
      border: `1px solid ${alpha(themeColors.white, 0.14)}`,
      '&:hover': {
        color: themeColors.white,
        backgroundColor: alpha(themeColors.white, 0.08),
      },
    },
    modalTextField: {
      '& .MuiInputBase-root': {
        color: themeColors.white,
        backgroundColor: alpha(themeColors.white, 0.04),
      },
      '& .MuiInputLabel-root': {
        color: alpha(themeColors.white, 0.65),
      },
      '& .MuiInputLabel-root.Mui-focused': {
        color: themeColors.white,
      },
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(themeColors.white, 0.2),
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(themeColors.white, 0.35),
      },
      '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: themeColors.white,
      },
      '& input[type="date"]::-webkit-calendar-picker-indicator': {
        filter: 'invert(1)',
      },
    },
    modalHeaderRow: {
      ...commonStyles.flexRowGap(2),
      justifyContent: 'flex-end',
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap' as const,
      flexShrink: 0,
    },
    tabGroup: {
      height: theme.spacing(5),
      backgroundColor: themeColors.grey1,
      border: `1px solid ${alpha(themeColors.white, 0.16)}`,
      ...commonStyles.borderRadius(1),
      overflow: 'hidden',
      '& .MuiToggleButtonGroup-grouped': {
        border: 0,
        margin: 0,
        '&:not(:first-of-type)': {
          borderLeft: `1px solid ${alpha(themeColors.white, 0.08)}`,
        },
      },
    },
    tabButton: {
      minWidth: theme.spacing(12),
      height: theme.spacing(5),
      color: themeColors.textSecondary,
      textTransform: 'none' as const,
      fontWeight: 700,
      letterSpacing: 0,
      ...commonStyles.paddingX(2),
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.08),
        color: themeColors.white,
      },
      '&.Mui-selected': {
        backgroundColor: alpha(themeColors.lightBlue, 0.22),
        color: themeColors.lightBlue,
        '&:hover': {
          backgroundColor: alpha(themeColors.lightBlue, 0.24),
        },
      },
      [theme.breakpoints.down('sm')]: {
        flex: 1,
        minWidth: 0,
      },
    },
  };
};

export const useEventCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    eventItem: {
      ...commonStyles.flexColumnGap(0),
      position: 'relative' as const,
      minHeight: theme.spacing(10), // Keep minHeight for consistency/skeleton feel
      height: 'auto', // Force expansion
      flexShrink: 0, // Prevent shrinking in flex container
      paddingBottom: theme.spacing(1), // Add internal padding at bottom to ensure spacing
    },
    source: {
      color: alpha(themeColors.white, 0.7),
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      ...commonStyles.mb(1),
    },
    headline: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      lineHeight: 1.5,
      ...commonStyles.mb(1),
    },
    description: {
      color: themeColors.textSecondary,
      lineHeight: 1.4,
      overflowWrap: 'anywhere' as const,
      ...commonStyles.mb(2),
    },
    descriptionLink: {
      color: themeColors.lightBlue,
      textDecoration: 'underline',
      textUnderlineOffset: theme.spacing(0.25),
      '&:hover': {
        color: alpha(themeColors.lightBlue, 0.82),
      },
    },
    dateTime: {
      color: alpha(themeColors.white, 0.7),
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      alignSelf: 'flex-end',
      marginTop: 'auto',
    },
  };
};

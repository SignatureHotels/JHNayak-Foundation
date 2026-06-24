import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAlertsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      // Maintain fixed height relative logic or adjust
      height: theme.spacing(50.125), // 401px / 8 = 50.125
      ...commonStyles.backgroundColor(themeColors.black),
      minHeight: 0,
      padding: 0,
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      boxSizing: 'border-box' as const,
      overflow: 'hidden',
      // Fix for FadeWrapper's inner Box blocking flex layout
      '& > div': {
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      },
      [theme.breakpoints.down('xl')]: {
        height: theme.spacing(50.125),
      },
      [theme.breakpoints.down('lg')]: {
        height: theme.spacing(45),
      },
      [theme.breakpoints.down('md')]: {
        height: theme.spacing(40),
      },
    },
    alertsContainer: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minHeight: 0,
      overflowY: 'auto' as const,
      overflowX: 'hidden' as const, // Hide horizontal scrollbar
      // Custom scrollbar styling
      '&::-webkit-scrollbar': {
        width: '6px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: '3px',
      },
      '&::-webkit-scrollbar-thumb:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
      },
    },
    loadingContainer: {
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyCenter,
      flex: 1,
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      // fontSize handled by Typography variant="body2"
      padding: theme.spacing(3),
    },
    emptyContainer: {
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyCenter,
      flex: 1,
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      // fontSize handled by Typography variant="body2"
      padding: theme.spacing(3),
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
      '& .MuiSvgIcon-root': {
        color: alpha(themeColors.white, 0.7),
      },
    },
    modalSummary: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexShrink: 0,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      paddingBottom: theme.spacing(1.5),
    },
    modalHeaderRow: {
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center',
      flexWrap: 'wrap' as const,
      flexShrink: 0,
      gap: theme.spacing(1.5),
    },
    modalAlertsTabGroup: {
      height: theme.spacing(5),
      backgroundColor: themeColors.grey1,
      border: `1px solid ${alpha(themeColors.white, 0.16)}`,
      ...commonStyles.borderRadius(1),
      overflow: 'hidden',
      '& .MuiToggleButtonGroup-grouped': {
        border: 0,
        margin: 0,
      },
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

export const useAlertsHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(1.5, 2),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    headerLeft: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      minWidth: 0,
    },
    alertIconContainer: {
      ...commonStyles.flexAlignCenter,
      width: theme.spacing(2.5),
      height: theme.spacing(2.5),
    },
    headerTitleContainer: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      cursor: 'pointer',
    },
    compactTabGroup: {
      height: theme.spacing(4),
      backgroundColor: themeColors.grey1,
      border: `1px solid ${alpha(themeColors.white, 0.16)}`,
      ...commonStyles.borderRadius(0.75),
      overflow: 'hidden',
      flex: 1,
      maxWidth: theme.spacing(36),
      '& .MuiToggleButtonGroup-grouped': {
        border: 0,
        margin: 0,
        '&:not(:first-of-type)': {
          borderLeft: `1px solid ${alpha(themeColors.white, 0.08)}`,
        },
      },
    },
    compactTabButton: {
      flex: 1,
      minWidth: 0,
      height: theme.spacing(4),
      color: themeColors.textSecondary,
      textTransform: 'none' as const,
      fontWeight: 700,
      fontSize: '0.75rem',
      letterSpacing: 0,
      ...commonStyles.paddingX(1),
      whiteSpace: 'nowrap' as const,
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
    },
    headerTitle: {
      color: themeColors.white,
      fontWeight: 600,
      lineHeight: 1.5,
    },
    dropdownIcon: {
      display: 'flex',
      alignItems: 'center',
    },
    menuPaper: {
      backgroundColor: themeColors.black,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      marginTop: theme.spacing(0.5),
      '& .MuiMenuItem-root': {
        fontSize: '0.875rem',
        padding: theme.spacing(1, 2),
        color: COMPONENT_COLORS.TEXT_WHITE_70,
        '&:hover': {
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          color: themeColors.white,
        },
        '&.Mui-selected': {
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          color: themeColors.white,
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
          },
        },
      },
    },
    headerRight: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    headerIconButton: {
      color: alpha(themeColors.white, 0.82),
      width: theme.spacing(4),
      height: theme.spacing(4),
      border: `1px solid ${alpha(themeColors.white, 0.14)}`,
      '&:hover': {
        color: themeColors.white,
        backgroundColor: alpha(themeColors.white, 0.08),
      },
    },
    alertsCount: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      // fontSize and fontWeight handled by Typography variant="body2"
    },
    separator: {
      width: theme.spacing(0.125), // 1px
      height: theme.spacing(1.5),
      backgroundColor: alpha(themeColors.white, 0.1),
    },
  };
};

export const useAlertsCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    alertItem: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignStart,
      padding: theme.spacing(1.5, 2),
      borderLeft: '4px solid transparent', // Default transparent border
      transition: 'all 0.2s ease',
    },
    selectedAlertItem: {
      borderLeft: `4px solid ${themeColors.green}`,
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    alertIconCircle: {
      ...commonStyles.flexAlignCenter,
      width: theme.spacing(3),
      height: theme.spacing(3),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(themeColors.grey1),
      flexShrink: 0,
    },
    alertContent: {
      ...commonStyles.flexColumnGap(0.5),
      flex: 1,
      minWidth: 0,
    },
    alertMessage: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.4,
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
    alertSource: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.4,
    },
    alertFooter: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
      ...commonStyles.mt(0.5),
    },
    alertDate: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: '0.75rem',
      lineHeight: 1.4,
    },
    alertSeverity: {
      fontWeight: 600,
      fontSize: '0.75rem',
      lineHeight: 1.2,
      marginBottom: theme.spacing(0.5),
      display: 'inline-block',
      textTransform: 'capitalize' as const,
      '&::before': {
        content: '"• "',
        marginRight: '4px',
      },
    },
  };
};

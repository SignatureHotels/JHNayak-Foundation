import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useActiveChartBoxStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      // Height handling: Fixed height on desktop, flexible on mobile if needed?
      // Keeping fixed height for scrollable internal content consistent
      height: theme.spacing(60.125),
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
        height: theme.spacing(60.125),
      },
      [theme.breakpoints.down('lg')]: {
        height: theme.spacing(50),
      },
      [theme.breakpoints.down('md')]: {
        height: theme.spacing(45),
      },
    },
    dateDialogPaper: {
      backgroundColor: 'transparent',
      boxShadow: 'none',
    },
    dateDialogCard: {
      minWidth: 360,
      border: `1px solid ${themeColors.grey2}`,
      boxShadow: '0 6px 24px rgba(0,0,0,0.45)',
    },
    dateDialogTitle: {
      color: themeColors.white,
      paddingBottom: theme.spacing(1),
    },
    dateDialogContent: {
      display: 'flex',
      gap: theme.spacing(2),
      marginTop: theme.spacing(2),
      paddingBottom: theme.spacing(1),
      paddingTop: theme.spacing(1),
    },
    dateDialogActions: {
      paddingLeft: theme.spacing(3),
      paddingRight: theme.spacing(3),
      paddingBottom: theme.spacing(2),
    },
    dateTextField: {
      overflow: 'visible',
      '& .MuiOutlinedInput-root': {
        color: themeColors.white,
      },
      '& .MuiInputLabel-root': {
        color: COMPONENT_COLORS.TEXT_WHITE_70,
        backgroundColor: themeColors.black,
        padding: '0 4px',
      },
      '& .MuiInputLabel-root.Mui-focused': {
        color: themeColors.white,
        backgroundColor: themeColors.black,
        padding: '0 4px',
      },
      '& .MuiInputLabel-root.MuiInputLabel-shrink': {
        transform: 'translate(14px, -4px) scale(0.75)',
        backgroundColor: themeColors.black,
        padding: '0 4px',
      },
    },
    dateTextFieldInput: {
      color: themeColors.white,
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minHeight: 0,
      overflowY: 'auto' as const,
      overflowX: 'hidden' as const, // Hide horizontal scrollbar
      // Custom scrollbar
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
      padding: theme.spacing(2),
      color: themeColors.white,
      textAlign: 'center' as const,
      // fontSize handled by Typography variant="body2"
    },
    loadingWrapper: {
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      minHeight: '400px',
      gap: theme.spacing(2),
    },
    emptyContainer: {
      padding: theme.spacing(2),
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      textAlign: 'center' as const,
      // fontSize handled by Typography variant="body2"
    },
  };
};

export const useActiveChartBoxHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(1, 1.5),
      borderBottom: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      width: '100%',
    },
    headerLeft: {
      ...commonStyles.flexRowGap(0.75),
      ...commonStyles.flexAlignCenter,
    },
    headerTitle: {
      color: themeColors.white,
      fontSize: '0.875rem',
      fontWeight: 500,
      lineHeight: 1.4,
    },
    headerRight: {
      ...commonStyles.flexRowGap(0.85),
      ...commonStyles.flexAlignCenter,
    },
    dropdownButton: {
      color: themeColors.white,
      textTransform: 'none' as const,
      padding: theme.spacing(0.4, 0.8),
      minWidth: theme.spacing(9),
      fontSize: '0.75rem',
      fontWeight: 500,
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      borderRadius: theme.spacing(0.75),
      '&:hover': {
        borderColor: themeColors.white,
        backgroundColor: alpha(themeColors.white, 0.05),
      },
    },
    menuItem: {
      minWidth: theme.spacing(16),
    },
    commentsCount: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      // fontSize and fontWeight handled by Typography variant="body2"
    },
    separator: {
      width: theme.spacing(0.125), // 1px
      height: theme.spacing(1.5),
      backgroundColor: COMPONENT_COLORS.BORDER_DEFAULT,
    },
  };
};

export const useActiveChartBoxCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    postContainer: {
      ...commonStyles.flexColumnGap(1),
      padding: theme.spacing(1.5, 2),
      position: 'relative' as const,
      '&:hover .card-actions': {
        opacity: 1,
      },
    },
    cardActionsContainer: {
      position: 'absolute' as const,
      top: theme.spacing(1),
      right: theme.spacing(1),
      opacity: 0,
      transition: 'opacity 0.2s',
      zIndex: 2,
    },
    actionButton: {
      padding: '4px',
      color: alpha(themeColors.white, 0.7),
      '&:hover': {
        color: themeColors.white,
        backgroundColor: alpha(themeColors.white, 0.1),
      },
    },
    menuPaper: {
      backgroundColor: '#1E1E1E',
      backgroundImage: 'none',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
      minWidth: 120,
    },
    menuAction: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
      padding: theme.spacing(1, 1.5),
      cursor: 'pointer',
      transition: 'background-color 0.2s',
      color: alpha(themeColors.white, 0.8),
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
        color: themeColors.white,
      },
    },
    expandModal: {
      position: 'absolute' as const,
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: '90%',
      maxWidth: 600,
      backgroundColor: themeColors.black,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      borderRadius: '16px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
      display: 'flex',
      flexDirection: 'column' as const,
      outline: 'none',
      maxHeight: '80vh',
    },
    modalHeader: {
      padding: theme.spacing(2, 3),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      color: themeColors.white,
    },
    modalBody: {
      padding: theme.spacing(3),
      overflowY: 'auto' as const,
      color: themeColors.white,
      lineHeight: 1.6,
      display: 'flex',
      flexDirection: 'column' as const,
      gap: theme.spacing(2),
    },
    modalComment: {
      color: themeColors.white,
      fontSize: '1.2rem', // 20px for better readability in the modal
      fontWeight: 400,
      lineHeight: 1.6,
      whiteSpace: 'pre-wrap' as const,
    },
    modalLink: {
      color: themeColors.lightBlue,
      textDecoration: 'none',
      fontSize: '0.875rem',
      wordBreak: 'break-all' as const,
      '&:hover': {
        textDecoration: 'underline',
      },
    },
    userInfo: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    avatar: {
      width: theme.spacing(4),
      height: theme.spacing(4),
      ...commonStyles.backgroundColor(themeColors.grey1),
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      flexShrink: 0,
    },
    userDetails: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      minWidth: 0,
    },
    username: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.4,
    },
    timestamp: {
      color: alpha(themeColors.white, 0.5),
      fontSize: '0.75rem',
      lineHeight: 1.4,
    },
    postContent: {
      ...commonStyles.flexColumnGap(0.5),
      ...commonStyles.paddingLeft(5),
      ...commonStyles.mt(0.5),
    },
    headline: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.4,
    },
    sourceContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(0.5),
      marginTop: theme.spacing(0.25),
    },
    source: {
      color: alpha(themeColors.white, 0.5),
      fontSize: '0.75rem',
      lineHeight: 1.4,
    },
    engagementContainer: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.paddingLeft(5),
      ...commonStyles.mt(0.5),
    },
    voteContainer: {
      ...commonStyles.flexRowGap(0.25),
      ...commonStyles.flexAlignCenter,
    },
    upvoteCount: {
      color: themeColors.green,
      // fontSize and fontWeight handled by Typography variant="body2"
    },
    downvoteCount: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
    },
    separatorLine: {
      width: 'calc(100% - 32px)',
      height: theme.spacing(0.125), // 1px
      backgroundColor: COMPONENT_COLORS.BORDER_DEFAULT,
      ...commonStyles.ml(5),
      ...commonStyles.mr(2),
    },
  };
};

export const useChatboxModalStyles = () => {
  const theme = useTheme();

  return {
    overlay: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    modalContainer: {
      position: 'relative' as const,
      width: '95%',
      height: '95vh',
      maxWidth: '1200px',
      backgroundColor: themeColors.black,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      borderRadius: '8px',
      display: 'flex',
      flexDirection: 'column' as const,
      boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
      outline: 'none',
    },
    headerWrapper: {
      flexShrink: 0,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    headerInner: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: theme.spacing(1.2, 2),
      gap: theme.spacing(1),
    },
    leftHeader: {
      flexShrink: 0
    },
    searchContainer: {
      display: 'flex',
      alignItems: 'center',
      backgroundColor: alpha(themeColors.white, 0.05),
      borderRadius: '6px',
      padding: '4px 12px',
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      width: '100%',
      maxWidth: '400px',
      transition: 'border-color 0.2s',
      margin: '0 auto', // Center if in flex column, but here flex row with space-between/center
      '&:focus-within': {
        borderColor: alpha(themeColors.white, 0.3)
      }
    },
    searchInput: {
      color: themeColors.white,
      fontSize: '0.875rem',
      width: '100%',
      '& input::placeholder': {
        color: alpha(themeColors.white, 0.5),
        opacity: 1
      }
    },
    closeButton: {
      color: alpha(themeColors.white, 0.7),
      padding: '6px 8px',
      flexShrink: 0,
      '&:hover': {
        color: themeColors.white,
        backgroundColor: alpha(themeColors.white, 0.1),
      },
    },
    contentWrapper: {
      flex: 1,
      overflowY: 'auto' as const,
      overflowX: 'hidden' as const,
      '&::-webkit-scrollbar': {
        width: '8px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: '4px',
      },
      '&::-webkit-scrollbar-thumb:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
      },
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100%',
      minHeight: '300px',
    },
    emptyContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100%',
      minHeight: '300px',
      color: alpha(themeColors.white, 0.5),
    },
  };
};

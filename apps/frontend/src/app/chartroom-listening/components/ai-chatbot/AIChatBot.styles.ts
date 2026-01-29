import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAIChartBotStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column' as const,
      width: '100%',
      height: theme.spacing(70),
      backgroundColor: themeColors.black,
      padding: 0,
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      boxSizing: 'border-box' as const,
      overflow: 'hidden',
      [theme.breakpoints.down('lg')]: {
        height: theme.spacing(60),
      },
      [theme.breakpoints.down('md')]: {
        height: 'auto',
        minHeight: theme.spacing(50),
      },
    },
    messagesContainer: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      minHeight: 0, // CRITICAL FIX: Allows flex child to shrink and scroll
      overflowY: 'auto' as const,
      overflowX: 'hidden' as const, // Hide horizontal scrollbar
      padding: theme.spacing(2, 3),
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
    // Sidebar Styles
    sidebarContainer: {
      width: '260px',
      minWidth: '260px',
      height: '100%',
      borderRight: `1px solid ${alpha(themeColors.white, 0.1)}`,
      backgroundColor: alpha(themeColors.black, 0.5),
      display: 'flex',
      flexDirection: 'column' as const,
    },
    sidebarHeader: {
      padding: theme.spacing(1, 2),
      height: theme.spacing(7), // Standardized height (56px)
      boxSizing: 'border-box' as const,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      color: themeColors.white,
      fontWeight: 600,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    sidebarList: {
      flex: 1,
      overflowY: 'auto' as const,
      padding: theme.spacing(1),
      display: 'flex',
      flexDirection: 'column' as const,
      gap: theme.spacing(0.5),
      '&::-webkit-scrollbar': {
        width: '4px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: '2px',
      },
    },
    sidebarItem: {
      padding: theme.spacing(1.5),
      borderRadius: theme.spacing(1),
      cursor: 'pointer',
      transition: 'all 0.2s',
      position: 'relative' as const,
      border: `1px solid ${alpha(themeColors.white, 0.05)}`,
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
      },
      '&:hover .sidebar-item-actions': {
        opacity: 1,
      },
    },
    sidebarItemActions: {
      position: 'absolute' as const,
      right: theme.spacing(1),
      top: theme.spacing(1),
      opacity: 0,
      transition: 'opacity 0.2s',
      zIndex: 2,
    },
    actionButton: {
      padding: '4px',
      color: themeColors.textSecondary,
      '&:hover': {
        color: themeColors.white,
        backgroundColor: alpha(themeColors.white, 0.1),
      },
    },
    deleteMenuButton: {
      color: themeColors.white,
      backgroundColor: '#1E1E1E',
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
      transition: 'background-color 0.2s',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
      '& .delete-icon': {
        color: '#FF4D4F',
      },
    },
    sidebarItemActive: {
      backgroundColor: alpha(themeColors.lightBlue, 0.1),
      border: `1px solid ${alpha(themeColors.lightBlue, 0.2)}`,
    },
    sidebarItemTime: {
      fontSize: '0.75rem',
      color: alpha(themeColors.white, 0.5),
      marginTop: theme.spacing(0.5),
      display: 'block'
    },
    newChatButton: {
      fontSize: '0.8rem',
      fontWeight: 500,
      fontFamily: theme.typography.fontFamily,
      padding: theme.spacing(0.5, 1),
      border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      borderRadius: '4px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      '&:hover': {
        borderColor: themeColors.lightBlue,
        color: themeColors.lightBlue,
        backgroundColor: alpha(themeColors.lightBlue, 0.05)
      }
    },
    confirmationModal: {
      position: 'absolute' as const,
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: 440,
      backgroundColor: '#212121', // ChatGPT feel
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      borderRadius: '16px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      ...commonStyles.padding(3),
      outline: 'none',
    },
    modalHeader: {
      ...commonStyles.mb(2),
      color: themeColors.white,
      fontWeight: 600,
      fontSize: '1.25rem',
    },
    modalBody: {
      ...commonStyles.mb(4),
      color: alpha(themeColors.white, 0.7),
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    modalFooter: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: theme.spacing(2),
    },
    cancelButton: {
      color: themeColors.white,
      textTransform: 'none' as const,
      borderRadius: '8px',
      padding: '8px 20px',
      borderColor: alpha(themeColors.white, 0.2),
      '&:hover': {
        borderColor: themeColors.white,
        backgroundColor: alpha(themeColors.white, 0.05),
      },
    },
    deleteButton: {
      backgroundColor: '#D32F2F', // Deep red
      color: themeColors.white,
      textTransform: 'none' as const,
      borderRadius: '8px',
      padding: '8px 20px',
      fontWeight: 600,
      '&:hover': {
        backgroundColor: '#B71C1C',
      },
    },
    mainWrapper: {
      display: 'flex',
      flexDirection: 'row' as const,
      height: '100%',
      width: '100%',
      overflow: 'hidden',
      position: 'relative' as const,
    },
    loadingOverlay: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: alpha(themeColors.black, 0.4),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10,
      backdropFilter: 'blur(2px)',
    },
    contentWrapper: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column' as const,
      position: 'relative' as const,
      minWidth: 0, // CRITICAL: Prevent flex item from overflowing parent
      overflow: 'hidden',
    },
  };
};

export const useAIChartBotHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(1, 3),
      height: theme.spacing(7), // Standardized height (56px)
      boxSizing: 'border-box' as const,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      position: 'relative' as const,
    },
    headerTitle: {
      color: themeColors.white,
      textAlign: 'center' as const,
      flex: 1,
      // Ensure it stays in center even with absolute button on right
      marginRight: theme.spacing(4),
      marginLeft: theme.spacing(4),
    },
    fullscreenButton: {
      position: 'absolute' as const,
      right: theme.spacing(2),
      color: themeColors.white,
      padding: theme.spacing(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    }
  };
};

export const useAIChartBotModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    dialog: {
      '& .MuiBackdrop-root': {
        backgroundColor: alpha(themeColors.black, 0.8),
        backdropFilter: 'blur(4px)',
      },
    },
    dialogPaper: {
      backgroundColor: 'transparent',
      boxShadow: 'none',
      backgroundImage: 'none',
      height: '90vh',
      maxHeight: '900px',
    },
    container: {
      display: 'flex',
      flexDirection: 'column' as const,
      width: '100%',
      height: '100%',
      backgroundColor: themeColors.black,
      padding: 0,
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      overflow: 'hidden',
    },
    mainWrapper: {
      display: 'flex',
      flexDirection: 'row' as const,
      height: '100%',
      width: '100%',
      overflow: 'hidden',
      position: 'relative' as const,
    },
    loadingOverlay: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: alpha(themeColors.black, 0.4),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10,
      backdropFilter: 'blur(2px)',
    },
    header: {
      position: 'relative' as const,
      display: 'flex',
      alignItems: 'center',
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      '& > div': {
        borderBottom: 'none', // Remove border from inner header
        flex: 1,
      }
    },
    closeButton: {
      position: 'absolute' as const,
      right: theme.spacing(2),
      top: '50%',
      transform: 'translateY(-50%)',
      color: themeColors.white,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    }
  };
};

export const useAIChartBotInputStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    inputContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(2, 3),
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      flexShrink: 0,
    },
    inputField: {
      '& .MuiOutlinedInput-root': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        ...commonStyles.borderRadius(1),
        color: themeColors.white,
        '& fieldset': {
          borderColor: alpha(themeColors.white, 0.1),
        },
        '&:hover fieldset': {
          borderColor: alpha(themeColors.white, 0.2),
        },
        '&.Mui-focused fieldset': {
          borderColor: alpha(themeColors.white, 0.2),
        },
        '& input': {
          color: themeColors.white,
          // fontSize handled by Typography variant="body2"
          padding: theme.spacing(1.5, 2),
          '&::placeholder': {
            color: alpha(themeColors.white, 0.7),
            opacity: 1,
          },
        },
      },
    },
    sendButton: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
      '&:disabled': {
        opacity: 0.5,
      },
    },
  };
};

export const useAIChartBotMessageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    getMessageWrapper: (sender: 'user' | 'ai') => ({
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      alignItems: sender === 'user' ? 'flex-end' : 'flex-start',
      gap: 0,
    }),
    getMessageBubble: (sender: 'user' | 'ai') => ({
      maxWidth: '75%',
      padding: theme.spacing(1.5, 2),
      ...commonStyles.borderRadius(1.5),
      ...commonStyles.backgroundColor(
        sender === 'user' ? themeColors.grey1 : themeColors.black
      ),
      border:
        sender === 'ai' ? `1px solid ${alpha(themeColors.white, 0.1)}` : 'none',
      ...commonStyles.flexColumnGap(0.5),
    }),
    getMessageText: (sender: 'user' | 'ai') => ({
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
      wordWrap: 'break-word' as const,
      whiteSpace: 'pre-line' as const, // Preserve newlines
    }),
    getTimestamp: (sender: 'user' | 'ai') => ({
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      // fontSize and fontWeight handled by Typography variant="body2"
      alignSelf: 'flex-end' as const,
      ...commonStyles.mt(0.5),
    }),
    // New styles for formatted AI response
    pointContainer: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: theme.spacing(0.5),
      marginBottom: theme.spacing(1.5),
    },
    pointHeader: {
      display: 'flex',
      flexDirection: 'row' as const,
      gap: theme.spacing(1),
      alignItems: 'flex-start',
    },
    pointNumber: {
      fontWeight: 'bold',
      color: themeColors.white, // Changed to white as requested
      minWidth: '20px',
    },
    pointContent: {
      flex: 1,
      color: themeColors.white,
    },
    explanationText: {
      color: alpha(themeColors.white, 0.8),
      fontSize: '0.9em', // slightly smaller
      marginLeft: theme.spacing(3.5), // Indent below content (number width + gap)
      marginTop: theme.spacing(0.5),
    },
    summaryContainer: {
      marginTop: theme.spacing(2),
      paddingTop: theme.spacing(1.5),
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      fontStyle: 'italic',
    },
    boldText: {
      fontWeight: 'bold',
      color: themeColors.white,
    },
    // Causality Analysis Dropdown Styles
    causalityContainer: {
      marginTop: theme.spacing(2),
      backgroundColor: themeColors.black,
      borderRadius: theme.spacing(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      overflow: 'hidden',
    },
    causalityHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: theme.spacing(1.5, 2),
      cursor: 'pointer',
      backgroundColor: alpha(themeColors.white, 0.05),
      transition: 'background-color 0.2s',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
    },
    causalityTitle: {
      color: themeColors.green, // using green since primary not available
      fontWeight: 600,
      fontSize: '0.9rem',
    },
    causalityContent: {
      padding: theme.spacing(2),
      color: themeColors.white,
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      backgroundColor: themeColors.black,
    },
    // Sidebar Styles - Moved to useAIChartBotStyles
  };
};

import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCopilotStyles = (flexHeight = false) => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      width: '100%',
      height: '100%',
      minHeight: 0,
      position: 'relative', // Ensure overlay is positioned relative to this
    },
    sidebarContainer: (mode: 'overlay' | 'fixed', position: 'left' | 'right') => ({
      width: '300px',
      ...commonStyles.backgroundColor(themeColors.black),
      borderLeft: position === 'right' && mode === 'fixed' ? `1px solid ${alpha(themeColors.white, 0.1)}` : 'none',
      borderRight: position === 'left' && mode === 'fixed' ? `1px solid ${alpha(themeColors.white, 0.1)}` : 'none',
      display: 'flex',
      flexDirection: 'column' as const,
      ...commonStyles.padding(2),
      ...(mode === 'fixed' && {
        height: '100%',
      }),
      ...(mode === 'overlay' && {
        position: 'absolute' as const,
        top: '50px', // Offset from header
        right: '10px',
        height: 'auto',
        maxHeight: '600px',
        zIndex: 10,
        boxShadow: '-4px 4px 10px rgba(0,0,0,0.5)',
        borderRadius: '8px',
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      }),
    }),
    sidebarHeader: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(2),
      ...commonStyles.mt(2),
    },
    newChatButton: {
      fontSize: '0.75rem',
      fontWeight: 500,
      fontFamily: theme.typography.fontFamily,
      color: themeColors.lightBlue,
      cursor: 'pointer',
      padding: '4px 8px',
      border: `1px solid ${themeColors.lightBlue}`,
      borderRadius: '4px',
      transition: 'all 0.2s',
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.1),
      },
    },
    sidebarList: {
      flex: 1,
      overflowY: 'auto' as const,
      ...commonStyles.flexColumnGap(1),
      '&::-webkit-scrollbar': {
        width: '6px',
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: alpha(themeColors.white, 0.2),
        borderRadius: '3px',
      },
    },
    sidebarItem: {
      ...commonStyles.padding(1.5),
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      border: `1px solid ${alpha(themeColors.white, 0.05)}`,
      position: 'relative',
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
      backgroundColor: alpha(themeColors.white, 0.1),
      borderLeft: `3px solid ${themeColors.lightBlue}`,
    },
    sidebarItemTime: {
      color: themeColors.textSecondary,
      marginTop: theme.spacing(0.5),
      display: 'block',
      fontSize: '0.75rem',
    },
    confirmationModal: {
      position: 'absolute' as const,
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: 440,
      backgroundColor: '#212121', // Slightly lighter grey for ChatGPT feel
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      borderRadius: '16px', // More rounded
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
  };
};

export const useCopilotHeaderStyles = () => {
  const commonStyles = useCommonStyles();
  return {
    container: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(0),
      ...commonStyles.borderRadius(1),
    },
    rightComponentStack: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    shareText: {
      color: themeColors.white,
      cursor: 'pointer',
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
    },
    downloadButton: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      color: themeColors.textSecondary,
      textTransform: 'none' as const,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.black),
        opacity: 0.9,
      },
    },
    promptHeaderContainer: {
      position: 'relative' as const,
      display: 'flex',
      alignItems: 'center',
      ...commonStyles.mt(1),
      ...commonStyles.mb(1),
      width: '100%',
      minHeight: '40px',
    },
    promptTitle: {
      color: themeColors.white,
      position: 'absolute' as const,
      left: '50%',
      transform: 'translateX(-50%)',
      whiteSpace: 'nowrap' as const,
      zIndex: 1,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body1"
    },
    modalTitle: {
      color: themeColors.white,
      fontWeight: 'bold',
      fontSize: '1rem',
      zIndex: 2,
    },
    iconButtonsStack: {
      ...commonStyles.flexRowGap(1),
      position: 'absolute' as const,
      right: 0,
      zIndex: 3,
    },
    iconButton: {
      color: themeColors.white,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.black),
      },
    },
    iconColor: themeColors.white,
    downloadIconColor: themeColors.lightBlue,
    historyButton: {
      textTransform: 'none' as const,
      color: themeColors.white,
      borderColor: alpha(themeColors.white, 0.2),
      fontSize: '0.75rem',
      '&:hover': {
        borderColor: themeColors.white,
        backgroundColor: alpha(themeColors.white, 0.05),
      },
    },
    popoverPaper: {
      backgroundColor: themeColors.black,
      backgroundImage: 'none',
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      borderRadius: '8px',
      marginTop: '8px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
      width: '320px',
      overflow: 'hidden',
    },
    popoverContent: {
      maxHeight: '400px',
      minHeight: '200px',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      '&::-webkit-scrollbar': {
        width: '6px',
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: alpha(themeColors.white, 0.2),
        borderRadius: '3px',
      },
    },
  };
};

export const useCopilotChatAreaStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    root: {
      flex: 1,
      height: '100%',
      minHeight: 0, // Important for flex child scrolling
      position: 'relative', // Ensure children's offsetTop is relative to this container
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(1),
      paddingTop: 0,
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingBottom(2),
      overflowY: 'auto', // Changed to auto
      overflowX: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      // White scrollbar styling - always visible
      '&::-webkit-scrollbar': {
        width: theme.spacing(1), // 8px
        WebkitAppearance: 'none',
      },
      '&::-webkit-scrollbar:vertical': {
        width: theme.spacing(1), // 8px
      },
      '&::-webkit-scrollbar-track': {
        ...commonStyles.backgroundColor(themeColors.grey3),
        ...commonStyles.borderRadius(0.5),
      },
      '&::-webkit-scrollbar-thumb': {
        ...commonStyles.backgroundColor(themeColors.white),
        ...commonStyles.borderRadius(0.5),
        minHeight: theme.spacing(2.5), // 20px
        '&:hover': {
          ...commonStyles.backgroundColor(themeColors.grey3),
        },
      },
      // Firefox scrollbar
      scrollbarWidth: 'thin' as const,
      scrollbarColor: `${themeColors.white} ${themeColors.grey1}`,
    },
    messageContainer: (role: 'user' | 'assistant') => ({
      ...commonStyles.flexColumnGap(1),
      alignItems: role === 'user' ? ('flex-end' as const) : ('flex-start' as const),
      width: '100%',
      marginBottom: theme.spacing(2),
    }),
    promptBox: (role: 'user' | 'assistant') => ({
      ...commonStyles.padding(2),
      border: `1px solid ${alpha(themeColors.white, role === 'assistant' ? 0.1 : 0.2)}`,
      ...commonStyles.borderRadius(1.5),
      maxWidth: '85%',
      // Black background for both as requested (or different shades)
      ...commonStyles.backgroundColor(
        role === 'user' ? themeColors.grey1 : themeColors.black
      ),
    }),
    promptText: {
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body1"
      color: themeColors.white,
      whiteSpace: 'pre-line' as const,
    },
    actionsStack: (role: 'user' | 'assistant') => ({
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      alignSelf: role === 'user' ? ('flex-end' as const) : ('flex-start' as const),
    }),
    timeAgoText: {
      color: themeColors.textSecondary,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="caption"
    },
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
      color: themeColors.white, // White numbers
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
  };
};

export const useCopilotInputStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      ...commonStyles.mb(0.5), // Reduced from 3 to move lower
    },
    inputContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      border: `1px solid ${alpha(themeColors.white, 0.98)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.backgroundColor(alpha(themeColors.white, 0.05)),
      ...commonStyles.paddingX(1),
      ...commonStyles.paddingY(0.5),
    },
    plusIconButton: {
      width: theme.spacing(4),
      height: theme.spacing(4),
      minWidth: theme.spacing(4),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(themeColors.white),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.padding(0),
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.9)),
      },
      '& svg': {
        color: themeColors.black,
      },
    },
    iconColor: themeColors.black,
    textField: {
      flex: 1,
      '& .MuiInputBase-root': {
        color: themeColors.white,
        // fontSize and fontFamily handled by Typography (for TextField input)
        '&::before': {
          display: 'none',
        },
        '&::after': {
          display: 'none',
        },
        '&:hover': {
          '&::before': {
            display: 'none',
          },
        },
        '&.Mui-focused': {
          '&::before': {
            display: 'none',
          },
          '&::after': {
            display: 'none',
          },
        },
      },
      '& .MuiInputBase-input': {
        color: themeColors.white,
        ...commonStyles.paddingY(1),
        ...commonStyles.paddingX(0),
        '&::placeholder': {
          color: alpha(themeColors.white, 0.5),
          opacity: 1,
        },
      },
    },
    sendButton: {
      width: theme.spacing(4),
      height: theme.spacing(4),
      minWidth: theme.spacing(4),
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.backgroundColor(themeColors.white),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.padding(0),
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.9)),
      },
      '&:disabled': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.94)),
      },
      '& svg': {
        color: themeColors.black,
      },
    },
  };
};

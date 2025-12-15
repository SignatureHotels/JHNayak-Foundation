import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAIChartBotStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      height: theme.spacing(50), // 400px / 8 = 50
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
      [theme.breakpoints.down('lg')]: {
        height: theme.spacing(45), // Fixed height
        minHeight: theme.spacing(40),
        maxHeight: theme.spacing(60),
      },
      [theme.breakpoints.down('md')]: {
        height: theme.spacing(40), // Fixed height
      },
    },
    messagesContainer: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      minHeight: 0,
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
  };
};

export const useAIChartBotHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(2, 3),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    headerTitle: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h6"
      lineHeight: 1.5,
    },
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
      ...commonStyles.flexColumnGap(0),
      alignItems: sender === 'user' ? ('flex-end' as const) : ('flex-start' as const),
      width: '100%',
    }),
    getMessageBubble: (sender: 'user' | 'ai') => ({
      maxWidth: '75%',
      padding: theme.spacing(1.5, 2),
      ...commonStyles.borderRadius(1.5),
      ...commonStyles.backgroundColor(
        sender === 'user' ? themeColors.grey1 : themeColors.grey2
      ),
      ...commonStyles.flexColumnGap(0.5),
    }),
    getMessageText: (sender: 'user' | 'ai') => ({
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
      wordWrap: 'break-word' as const,
    }),
    getTimestamp: (sender: 'user' | 'ai') => ({
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      // fontSize and fontWeight handled by Typography variant="body2"
      alignSelf: 'flex-end' as const,
      ...commonStyles.mt(0.5),
    }),
  };
};

import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';

export const useAIChartBotStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      height: '400px',
      backgroundColor: ComponentColors.BG_BLACK,
      minHeight: 0,
    },
    header: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing(2, 3),
      borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    headerTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    messagesContainer: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      padding: theme.spacing(2, 3),
      gap: theme.spacing(2),
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
    },
    messageWrapper: (sender: 'user' | 'ai') => ({
      display: 'flex',
      flexDirection: 'column',
      alignItems: sender === 'user' ? 'flex-end' : 'flex-start',
      width: '100%',
    }),
    messageBubble: (sender: 'user' | 'ai') => ({
      maxWidth: '75%',
      padding: theme.spacing(1.5, 2),
      borderRadius: theme.spacing(1.5),
      backgroundColor:
        sender === 'user'
          ? ComponentColors.BG_GREY1
          : ComponentColors.BG_GREY2,
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(0.5),
    }),
    messageText: (sender: 'user' | 'ai') => ({
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
      wordWrap: 'break-word',
    }),
    timestamp: (sender: 'user' | 'ai') => ({
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '12px',
      fontWeight: 400,
      alignSelf: 'flex-end',
      marginTop: theme.spacing(0.5),
    }),
    inputContainer: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing(2, 3),
      borderTop: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      flexShrink: 0,
    },
    inputField: {
      '& .MuiOutlinedInput-root': {
        backgroundColor: ComponentColors.BG_GREY2,
        borderRadius: theme.spacing(1),
        color: ComponentColors.TEXT_WHITE,
        '& fieldset': {
          borderColor: ComponentColors.BORDER_DEFAULT,
        },
        '&:hover fieldset': {
          borderColor: ComponentColors.BORDER_HOVER,
        },
        '&.Mui-focused fieldset': {
          borderColor: ComponentColors.BORDER_HOVER,
        },
        '& input': {
          color: ComponentColors.TEXT_WHITE,
          fontSize: '14px',
          padding: theme.spacing(1.5, 2),
          '&::placeholder': {
            color: ComponentColors.TEXT_WHITE_70,
            opacity: 1,
          },
        },
      },
    },
    sendButton: {
      color: ComponentColors.TEXT_WHITE,
      padding: theme.spacing(0.5),
      '&:hover': {
        backgroundColor: ComponentColors.BG_GREY1,
      },
      '&:disabled': {
        opacity: 0.5,
      },
    },
  };
};


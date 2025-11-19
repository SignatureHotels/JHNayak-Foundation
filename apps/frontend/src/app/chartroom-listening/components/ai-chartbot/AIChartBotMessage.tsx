import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { ChatMessage } from '../../mock-data/ai-chatbot';

interface AIChartBotMessageProps {
  message: ChatMessage;
}

const useAIChartBotMessageStyles = () => {
  const theme = useTheme();

  return {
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
        sender === 'user' ? ComponentColors.BG_GREY1 : ComponentColors.BG_GREY2,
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
  };
};

const AIChartBotMessage = ({ message }: AIChartBotMessageProps) => {
  const styles = useAIChartBotMessageStyles();

  return (
    <Box sx={styles.messageWrapper(message.sender)}>
      <Box sx={styles.messageBubble(message.sender)}>
        <Typography sx={styles.messageText(message.sender)}>
          {message.text}
        </Typography>
        <Typography sx={styles.timestamp(message.sender)}>
          {message.timestamp}
        </Typography>
      </Box>
    </Box>
  );
};

export default AIChartBotMessage;

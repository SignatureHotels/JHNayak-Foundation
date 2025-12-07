import { Box, Typography } from '@mui/material';
import { ChatMessage } from '../../mock-data/ai-chatbot';
import { useAIChartBotMessageStyles } from './AIChatBot.styles';

interface AIChartBotMessageProps {
  message: ChatMessage;
}

const AIChartBotMessage = ({ message }: AIChartBotMessageProps) => {
  const styles = useAIChartBotMessageStyles();

  return (
    <Box sx={styles.getMessageWrapper(message.sender)}>
      <Box sx={styles.getMessageBubble(message.sender)}>
        <Typography variant="body2" sx={styles.getMessageText(message.sender)}>
          {message.text}
        </Typography>
        <Typography variant="body2" sx={styles.getTimestamp(message.sender)}>
          {message.timestamp}
        </Typography>
      </Box>
    </Box>
  );
};

export default AIChartBotMessage;

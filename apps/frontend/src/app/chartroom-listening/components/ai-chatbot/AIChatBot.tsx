import { Box } from '@mui/material';
import { chatMessages } from '../../mock-data/ai-chatbot';
import { CardLayout } from '../../../../components/card-layout';
import AIChartBotHeader from './AIChatBotHeader';
import AIChartBotMessage from './AIChatBotMessage';
import AIChartBotInput from './AIChatBotInput';
import { useAIChartBotStyles } from './AIChatBot.styles';

const AIChartBot = () => {
  const styles = useAIChartBotStyles();

  const handleSend = (message: string) => {
    // Handle send message logic here
    // TODO: Implement send message functionality
  };

  return (
    <CardLayout variant="black" sx={styles.container}>
      <AIChartBotHeader />

      <Box sx={styles.messagesContainer}>
        {chatMessages.map((message) => (
          <AIChartBotMessage key={message.id} message={message} />
        ))}
      </Box>

      <AIChartBotInput onSend={handleSend} />
    </CardLayout>
  );
};

export default AIChartBot;

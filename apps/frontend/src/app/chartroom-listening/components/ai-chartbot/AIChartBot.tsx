import { Box } from '@mui/material';
import { chatMessages } from '../../mock-data/ai-chatbot';
import { CardLayout } from '../../../../components/card-layout';
import AIChartBotHeader from './AIChartBotHeader';
import AIChartBotMessage from './AIChartBotMessage';
import AIChartBotInput from './AIChartBotInput';
import { useAIChartBotStyles } from './AIChartBot.styles';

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

import { Box } from '@mui/material';
import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { chatMessages } from '../../mock-data/ai-chatbot';
import { CardLayout } from '../../../../components/card-layout';
import AIChartBotHeader from './AIChartBotHeader';
import AIChartBotMessage from './AIChartBotMessage';
import AIChartBotInput from './AIChartBotInput';

const useAIChartBotStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      height: '400px',
      backgroundColor: ComponentColors.BG_BLACK,
      minHeight: 0,
      padding: 0,
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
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
  };
};

const AIChartBot = () => {
  const styles = useAIChartBotStyles();

  const handleSend = (message: string) => {
    // Handle send message logic here
    console.log('Sending message:', message);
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

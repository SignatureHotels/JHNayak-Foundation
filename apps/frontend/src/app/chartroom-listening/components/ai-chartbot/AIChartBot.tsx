import { Box, useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { chatMessages } from '../../mock-data/ai-chatbot';
import { CardLayout } from '../../../../components/card-layout';
import AIChartBotHeader from './AIChartBotHeader';
import AIChartBotMessage from './AIChartBotMessage';
import AIChartBotInput from './AIChartBotInput';

const useAIChartBotStyles = () => {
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
    },
    messagesContainer: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      padding: theme.spacing(2, 3),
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

import { Box, Typography, useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { ChatMessage } from '../../mock-data/ai-chatbot';

interface AIChartBotMessageProps {
  message: ChatMessage;
}

const useAIChartBotMessageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    messageWrapper: (sender: 'user' | 'ai') => ({
      ...commonStyles.flexColumnGap(0),
      alignItems: sender === 'user' ? 'flex-end' : 'flex-start',
      width: '100%',
    }),
    messageBubble: (sender: 'user' | 'ai') => ({
      maxWidth: '75%',
      padding: theme.spacing(1.5, 2),
      ...commonStyles.borderRadius(1.5),
      ...commonStyles.backgroundColor(
        sender === 'user' ? themeColors.grey1 : themeColors.grey2
      ),
      ...commonStyles.flexColumnGap(0.5),
    }),
    messageText: (sender: 'user' | 'ai') => ({
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
      wordWrap: 'break-word',
    }),
    timestamp: (sender: 'user' | 'ai') => ({
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.body2.fontSize || '12px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      alignSelf: 'flex-end',
      ...commonStyles.mt(0.5),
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

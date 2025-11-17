import { useState } from 'react';
import { Box, Typography, TextField, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { useAIChartBotStyles } from './AIChartBot.styles';
import {
  ComponentIcons,
  ComponentLabels,
  ComponentColors,
} from '../../utils/constants';
import { chatMessages } from '../mock-data/ai-chatbot';
import { CardLayout } from '../../../../components/card-layout';

const AIChartBot = () => {
  const styles = useAIChartBotStyles();
  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (inputValue.trim()) {
      // Handle send message logic here
      console.log('Sending message:', inputValue);
      setInputValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <CardLayout
      variant="black"
      padding={0}
      borderRadius={1.5}
      border={`1px solid ${ComponentColors.BORDER_DEFAULT}`}
      sx={styles.container}
    >
      {/* Header */}
      <Box sx={styles.header}>
        <Typography sx={styles.headerTitle}>
          {ComponentLabels.CHAT_WITH_ARGUS_AI}
        </Typography>
      </Box>

      {/* Messages Container */}
      <Box sx={styles.messagesContainer}>
        {chatMessages.map((message) => (
          <Box key={message.id} sx={styles.messageWrapper(message.sender)}>
            <Box sx={styles.messageBubble(message.sender)}>
              <Typography sx={styles.messageText(message.sender)}>
                {message.text}
              </Typography>
              <Typography sx={styles.timestamp(message.sender)}>
                {message.timestamp}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>

      {/* Input Section */}
      <Box sx={styles.inputContainer}>
        <TextField
          fullWidth
          placeholder={ComponentLabels.TYPE_HERE}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          sx={styles.inputField}
          InputProps={{
            endAdornment: (
              <IconButton
                sx={styles.sendButton}
                onClick={handleSend}
                disabled={!inputValue.trim()}
              >
                <Icon
                  path={ComponentIcons.SEND}
                  size={0.9}
                  color={
                    inputValue.trim()
                      ? ComponentColors.TEXT_WHITE
                      : ComponentColors.TEXT_WHITE_70
                  }
                />
              </IconButton>
            ),
          }}
        />
      </Box>
    </CardLayout>
  );
};

export default AIChartBot;

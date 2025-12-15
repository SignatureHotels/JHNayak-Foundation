import { useState } from 'react';
import { Box, TextField, IconButton, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useAIChartBotInputStyles } from './AIChatBot.styles';

interface AIChartBotInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

const AIChartBotInput = ({ onSend, disabled }: AIChartBotInputProps) => {
  const styles = useAIChartBotInputStyles();
  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (inputValue.trim()) {
      onSend(inputValue);
      setInputValue('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box sx={styles.inputContainer}>
      <TextField
        fullWidth
        placeholder={COMPONENT_LABELS.TYPE_HERE}
        value={inputValue}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setInputValue(e.target.value)
        }
        onKeyDown={handleKeyDown}
        disabled={disabled}
        sx={styles.inputField}
        slotProps={{
          input: {
            endAdornment: (
              <IconButton
                sx={styles.sendButton}
                onClick={handleSend}
                disabled={!inputValue.trim() || disabled}
              >
                <Icon
                  path={COMPONENT_ICONS.SEND}
                  size={0.9}
                  color={
                    inputValue.trim()
                      ? themeColors.white
                      : alpha(themeColors.white, 0.7)
                  }
                />
              </IconButton>
            ),
          },
        }}
      />
    </Box>
  );
};

export default AIChartBotInput;

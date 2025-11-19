import { useState } from 'react';
import { Box, TextField, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { useTheme } from '@mui/material';
import {
  ComponentIcons,
  ComponentLabels,
  ComponentColors,
} from '../../utils/constants';

interface AIChartBotInputProps {
  onSend: (message: string) => void;
}

const useAIChartBotInputStyles = () => {
  const theme = useTheme();

  return {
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

const AIChartBotInput = ({ onSend }: AIChartBotInputProps) => {
  const styles = useAIChartBotInputStyles();
  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (inputValue.trim()) {
      onSend(inputValue);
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
  );
};

export default AIChartBotInput;


import { useState } from 'react';
import { Box, TextField, IconButton, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COMPONENT_COLORS,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface AIChartBotInputProps {
  onSend: (message: string) => void;
}

const useAIChartBotInputStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    inputContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(2, 3),
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      flexShrink: 0,
    },
    inputField: {
      '& .MuiOutlinedInput-root': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        ...commonStyles.borderRadius(1),
        color: themeColors.white,
        '& fieldset': {
          borderColor: alpha(themeColors.white, 0.1),
        },
        '&:hover fieldset': {
          borderColor: alpha(themeColors.white, 0.2),
        },
        '&.Mui-focused fieldset': {
          borderColor: alpha(themeColors.white, 0.2),
        },
        '& input': {
          color: themeColors.white,
          fontSize: theme.typography.body2.fontSize || '14px',
          padding: theme.spacing(1.5, 2),
          '&::placeholder': {
            color: alpha(themeColors.white, 0.7),
            opacity: 1,
          },
        },
      },
    },
    sendButton: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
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
        placeholder={COMPONENT_LABELS.TYPE_HERE}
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
        }}
      />
    </Box>
  );
};

export default AIChartBotInput;


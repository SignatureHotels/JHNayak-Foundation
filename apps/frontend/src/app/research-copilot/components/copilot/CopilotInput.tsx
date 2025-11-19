import { useState } from 'react';
import { Box, TextField, IconButton, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { mdiPlus, mdiArrowUp } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';

const useCopilotInputStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
      marginBottom: theme.spacing(3),
    },
    inputContainer: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      border: `1px solid rgba(255, 255, 255, 0.98)`,
      borderRadius: theme.spacing(1),
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      padding: theme.spacing(0.5, 1),
      gap: theme.spacing(1),
    },
    plusIconButton: {
      width: '32px',
      height: '32px',
      minWidth: '32px',
      borderRadius: '50%',
      backgroundColor: themeColors.white,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 0,
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
      },
      '& svg': {
        color: themeColors.black,
      },
    },
    textField: {
      flex: 1,
      '& .MuiInputBase-root': {
        color: themeColors.white,
        fontSize: '14px',
        '&::before': {
          display: 'none',
        },
        '&::after': {
          display: 'none',
        },
        '&:hover': {
          '&::before': {
            display: 'none',
          },
        },
        '&.Mui-focused': {
          '&::before': {
            display: 'none',
          },
          '&::after': {
            display: 'none',
          },
        },
      },
      '& .MuiInputBase-input': {
        color: themeColors.white,
        padding: theme.spacing(1, 0),
        '&::placeholder': {
          color: 'rgba(255, 255, 255, 0.5)',
          opacity: 1,
        },
      },
    },
    sendButton: {
      width: '32px',
      height: '32px',
      minWidth: '32px',
      borderRadius: theme.spacing(0.75),
      backgroundColor: themeColors.white,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 0,
      '&:hover': {
        backgroundColor: 'rgba(249, 243, 243, 0.9)',
      },
      '&:disabled': {
        backgroundColor: 'rgba(242, 238, 238, 0.94)',
      },
      '& svg': {
        color: themeColors.black,
      },
    },
  };
};

const CopilotInput = () => {
  const styles = useCopilotInputStyles();
  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (inputValue.trim()) {
      // Handle send action
      console.log('Sending:', inputValue);
      setInputValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box sx={styles.container}>
      <Box sx={styles.inputContainer}>
        <IconButton sx={styles.plusIconButton}>
          <Icon path={mdiPlus} size={0.9} color={themeColors.black} />
        </IconButton>
        <TextField
          fullWidth
          placeholder="Type here"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          sx={styles.textField}
          variant="standard"
        />
        <IconButton
          sx={styles.sendButton}
          onClick={handleSend}
          disabled={!inputValue.trim()}
        >
          <Icon path={mdiArrowUp} size={0.9} color={themeColors.black} />
        </IconButton>
      </Box>
    </Box>
  );
};

export default CopilotInput;

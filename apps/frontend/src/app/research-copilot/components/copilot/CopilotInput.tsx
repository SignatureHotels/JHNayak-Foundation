import { useState } from 'react';
import { Box, TextField, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { mdiPlus, mdiArrowUp } from '@mdi/js';
import { useCopilotInputStyles } from './CopilotInput.styles';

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
          <Icon path={mdiPlus} size={0.9} color={styles.iconColor} />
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
          <Icon path={mdiArrowUp} size={0.9} color={styles.iconColor} />
        </IconButton>
      </Box>
    </Box>
  );
};

export default CopilotInput;

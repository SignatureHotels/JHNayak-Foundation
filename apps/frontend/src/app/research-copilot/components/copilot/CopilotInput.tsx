import { useState } from 'react';
import { Box, TextField, IconButton, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { mdiPlus, mdiArrowUp } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useCopilotInputStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      ...commonStyles.mb(3),
    },
    inputContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      border: `1px solid ${alpha(themeColors.white, 0.98)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.backgroundColor(alpha(themeColors.white, 0.05)),
      ...commonStyles.paddingX(1),
      ...commonStyles.paddingY(0.5),
    },
    plusIconButton: {
      width: theme.spacing(4),
      height: theme.spacing(4),
      minWidth: theme.spacing(4),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(themeColors.white),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.padding(0),
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.9)),
      },
      '& svg': {
        color: themeColors.black,
      },
    },
    iconColor: themeColors.black,
    textField: {
      flex: 1,
      '& .MuiInputBase-root': {
        color: themeColors.white,
        fontSize: theme.typography.body2.fontSize,
        fontFamily: theme.typography.fontFamily,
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
        ...commonStyles.paddingY(1),
        ...commonStyles.paddingX(0),
        '&::placeholder': {
          color: alpha(themeColors.white, 0.5),
          opacity: 1,
        },
      },
    },
    sendButton: {
      width: theme.spacing(4),
      height: theme.spacing(4),
      minWidth: theme.spacing(4),
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.backgroundColor(themeColors.white),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.padding(0),
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.9)),
      },
      '&:disabled': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.94)),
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

import {
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
  useTheme,
} from '@mui/material';
import Icon from '@mdi/react';
import { mdiPlus, mdiArrowUp } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { initialPrompt } from '../../dummy-data/research-data';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { useState } from 'react';
import { ICONS } from '../../utils/constants';

const useCopilotStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    root: {
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
    },
    header: {
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(2),
    },
    headerActions: {
      ...commonStyles.flexAlignCenter,
    },
    iconsRow: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.mb(2),
    },
    iconButton: {
      color: themeColors.textSecondary,
      '&:hover': {
        backgroundColor: themeColors.grey2,
      },
    },
    promptContainer: {
      flex: 1,
      ...commonStyles.mb(2),
      overflowY: 'auto',
    },
    promptBubble: {
      backgroundColor: themeColors.grey2,
      borderRadius: theme.spacing(1),
      ...commonStyles.padding(2),
      ...commonStyles.mb(1),
    },
    promptMeta: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    editButton: {
      padding: theme.spacing(0.5),
      '&:hover': {
        backgroundColor: themeColors.grey2,
      },
    },
    inputContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      backgroundColor: themeColors.grey2,
      borderRadius: theme.spacing(1),
      ...commonStyles.padding(1),
    },
    inputIcon: {
      color: themeColors.textSecondary,
    },
    inputField: {
      '& .MuiOutlinedInput-root': {
        backgroundColor: 'transparent',
        border: 'none',
        '& fieldset': {
          border: 'none',
        },
        '&:hover fieldset': {
          border: 'none',
        },
        '&.Mui-focused fieldset': {
          border: 'none',
        },
      },
    },
    sendButton: {
      color: themeColors.lightBlue,
      '&:disabled': {
        color: themeColors.textSecondary,
      },
      '&:hover:not(:disabled)': {
        backgroundColor: themeColors.grey3,
      },
    },
  };
};

const Copilot = () => {
  const styles = useCopilotStyles();
  const commonStyles = useCommonStyles();
  const [inputValue, setInputValue] = useState('');

  const formatTimeAgo = (date: Date) => {
    return 'Just now';
  };

  return (
    <Box sx={styles.root}>
      {/* Header */}
      <Box sx={styles.header}>
        <Typography variant="h3" color="whiteText">
          Research Copilot
        </Typography>
        <Box sx={styles.headerActions}>
          <Typography
            variant="body2"
            sx={{
              color: themeColors.lightBlue,
              cursor: 'pointer',
              ...commonStyles.mr(2),
            }}
          >
            Share Report
          </Typography>
          <Button
            variant="contained"
            sx={{
              backgroundColor: themeColors.lightBlue,
              color: themeColors.black,
              textTransform: 'none',
              '&:hover': {
                backgroundColor: themeColors.lightBlue,
                opacity: 0.9,
              },
            }}
          >
            Download Report
          </Button>
        </Box>
      </Box>

      {/* Icons Row */}
      <Box sx={styles.iconsRow}>
        <IconButton size="small" sx={styles.iconButton}>
          <Icon path={ICONS.zoom} size={1} color={themeColors.textSecondary} />
        </IconButton>
        <IconButton size="small" sx={styles.iconButton}>
          <Icon
            path={ICONS.zoomIn}
            size={1}
            color={themeColors.textSecondary}
          />
        </IconButton>
        <IconButton size="small" sx={styles.iconButton}>
          <Icon
            path={ICONS.fitToScreen}
            size={1}
            color={themeColors.textSecondary}
          />
        </IconButton>
        <IconButton size="small" sx={styles.iconButton}>
          <Icon
            path={ICONS.fullscreen}
            size={1}
            color={themeColors.textSecondary}
          />
        </IconButton>
      </Box>

      {/* Prompt Display */}
      <Box sx={styles.promptContainer}>
        <Box sx={styles.promptBubble}>
          <Typography variant="body1" color="whiteText">
            {initialPrompt.text}
          </Typography>
        </Box>
        <Box sx={styles.promptMeta}>
          <Typography variant="caption" color="textSecondary">
            {formatTimeAgo(initialPrompt.timestamp)} Edit
          </Typography>
          {initialPrompt.isEditable && (
            <IconButton size="small" sx={styles.editButton}>
              <Icon
                path={ICONS.edit}
                size={0.7}
                color={themeColors.textSecondary}
              />
            </IconButton>
          )}
        </Box>
      </Box>

      {/* Input Field */}
      <Box sx={styles.inputContainer}>
        <IconButton size="small" sx={styles.inputIcon}>
          <Icon path={mdiPlus} size={1} color={themeColors.textSecondary} />
        </IconButton>
        <TextField
          fullWidth
          placeholder="Type here"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          sx={styles.inputField}
          InputProps={{
            sx: {
              color: themeColors.white,
              '&::placeholder': {
                color: themeColors.textSecondary,
              },
            },
          }}
        />
        <IconButton
          size="small"
          sx={styles.sendButton}
          disabled={!inputValue.trim()}
        >
          <Icon
            path={mdiArrowUp}
            size={1}
            color={
              inputValue.trim()
                ? themeColors.lightBlue
                : themeColors.textSecondary
            }
          />
        </IconButton>
      </Box>
    </Box>
  );
};

export default Copilot;

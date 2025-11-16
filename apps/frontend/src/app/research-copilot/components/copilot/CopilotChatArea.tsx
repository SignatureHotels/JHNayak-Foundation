import { Box, Typography, IconButton, Stack, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { initialPrompt } from '../../dummy-data/research-data';
import { ICONS } from '../../utils/constants';

const useCopilotChatAreaStyles = () => {
  const theme = useTheme();
  return {
    root: {
      flex: 1,
      height: '100%',
      minHeight: '470px',
      backgroundColor: themeColors.black,
      borderRadius: theme.spacing(1),
      paddingTop: 0,
      paddingLeft: theme.spacing(2),
      paddingRight: theme.spacing(2),
      paddingBottom: theme.spacing(2),
      overflowY: 'scroll',
      overflowX: 'hidden',
      // White scrollbar styling - always visible
      '&::-webkit-scrollbar': {
        width: '8px',
        '-webkit-appearance': 'none',
      },
      '&::-webkit-scrollbar:vertical': {
        width: '8px',
      },
      '&::-webkit-scrollbar-track': {
        backgroundColor: themeColors.grey3,
        borderRadius: '4px',
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: themeColors.white,
        borderRadius: '4px',
        minHeight: '20px',
        '&:hover': {
          backgroundColor: themeColors.grey3,
        },
      },
      // Firefox scrollbar
      scrollbarWidth: 'thin',
      scrollbarColor: `${themeColors.white} ${themeColors.grey1}`,
    },
    editButton: {
      '&:hover': {
        backgroundColor: themeColors.grey1,
      },
    },
    editButtonBox: {
      color: themeColors.black,
      cursor: 'pointer',
      backgroundColor: themeColors.white,
      padding: '2px 8px',
      borderRadius: theme.spacing(0.5),
      border: 'none',
      fontSize: '12px',
      '&:hover': {
        backgroundColor: themeColors.grey2,
      },
    },
  };
};

const CopilotChatArea = () => {
  const styles = useCopilotChatAreaStyles();

  const formatTimeAgo = (date: Date) => {
    return 'Just now';
  };

  return (
    <Box sx={styles.root}>
      <Box
        padding={2}
        marginBottom={1}
        border={`1px solid ${themeColors.white}`}
        borderRadius={1}
        minHeight="100px"
      >
        <Typography variant="body1" color="whiteText">
          {initialPrompt.text}
        </Typography>
      </Box>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Typography variant="caption" color="textSecondary">
          {formatTimeAgo(initialPrompt.timestamp)}
        </Typography>
        <Box component="button" sx={styles.editButtonBox}>
          Edit
        </Box>
        {initialPrompt.isEditable && (
          <IconButton size="small" sx={styles.editButton}>
            <Icon
              path={ICONS.edit}
              size={0.7}
              color={themeColors.textSecondary}
            />
          </IconButton>
        )}
      </Stack>
    </Box>
  );
};

export default CopilotChatArea;

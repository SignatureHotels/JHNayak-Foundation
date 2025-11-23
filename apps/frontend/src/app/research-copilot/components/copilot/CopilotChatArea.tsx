import { Box, Typography, IconButton, Stack } from '@mui/material';
import Icon from '@mdi/react';
import { initialPrompt } from '../../dummy-data/research-data';
import { ICONS } from '../../utils/constants';
import { formatTimeAgo } from '../../../../utils';
import { useCopilotChatAreaStyles } from './CopilotChatArea.styles';

const CopilotChatArea = () => {
  const styles = useCopilotChatAreaStyles();

  return (
    <Box sx={styles.root}>
      <Box sx={styles.promptBox}>
        <Typography variant="body1" sx={styles.promptText}>
          {initialPrompt.text}
        </Typography>
      </Box>
      <Stack direction="row" sx={styles.actionsStack}>
        <Typography variant="caption" sx={styles.timeAgoText}>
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
              color={styles.editIconColor}
            />
          </IconButton>
        )}
      </Stack>
    </Box>
  );
};

export default CopilotChatArea;

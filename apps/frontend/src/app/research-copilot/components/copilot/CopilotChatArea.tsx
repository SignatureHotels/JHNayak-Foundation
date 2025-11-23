import { Box, Typography, IconButton, Stack, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { initialPrompt } from '../../dummy-data/research-data';
import { ICONS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useCopilotChatAreaStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    root: {
      flex: 1,
      height: '100%',
      minHeight: '530px',
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(1),
      paddingTop: 0,
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingBottom(2),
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
        ...commonStyles.backgroundColor(themeColors.grey3),
        ...commonStyles.borderRadius(0.5),
      },
      '&::-webkit-scrollbar-thumb': {
        ...commonStyles.backgroundColor(themeColors.white),
        ...commonStyles.borderRadius(0.5),
        minHeight: '20px',
        '&:hover': {
          ...commonStyles.backgroundColor(themeColors.grey3),
        },
      },
      // Firefox scrollbar
      scrollbarWidth: 'thin',
      scrollbarColor: `${themeColors.white} ${themeColors.grey1}`,
    },
    promptBox: {
      ...commonStyles.padding(2),
      ...commonStyles.mb(1),
      border: `1px solid ${alpha(themeColors.white, 1)}`,
      ...commonStyles.borderRadius(1),
      minHeight: '100px',
    },
    promptText: {
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight,
      color: themeColors.white,
    },
    actionsStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    editButton: {
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    },
    editIconColor: themeColors.textSecondary,
    timeAgoText: {
      color: themeColors.textSecondary,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
    },
    editButtonBox: {
      color: themeColors.black,
      cursor: 'pointer',
      ...commonStyles.backgroundColor(themeColors.white),
      ...commonStyles.paddingX(1),
      ...commonStyles.paddingY(0.25),
      ...commonStyles.borderRadius(0.5),
      border: 'none',
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey2),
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

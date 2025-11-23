import { Box, Typography, Checkbox, useTheme } from '@mui/material';
import { COMPONENT_LABELS, COMPONENT_COLORS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { ChatRoomOption } from '../../mock-data/chat-room';

interface ChatRoomSectionProps {
  options: ChatRoomOption[];
  selectedChatRooms: Set<string>;
  onToggle: (optionId: string) => void;
}

const useChatRoomSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    categorySection: {
      ...commonStyles.flexColumnGap(1.5),
    },
    categoryTitle: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.button.fontWeight || 500,
      lineHeight: 1.5,
    },
    chatRoomOptions: {
      ...commonStyles.flexColumnGap(0.5),
    },
    chatRoomOption: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    checkbox: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      '&.Mui-checked': {
        color: themeColors.green,
      },
      '& .MuiSvgIcon-root': {
        fontSize: theme.spacing(2.25), // 18px / 8 = 2.25
      },
    },
    chatRoomLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '13px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.5,
      wordBreak: 'break-all',
    },
  };
};

const ChatRoomSection = ({
  options,
  selectedChatRooms,
  onToggle,
}: ChatRoomSectionProps) => {
  const styles = useChatRoomSectionStyles();

  return (
    <Box sx={styles.categorySection}>
      <Typography sx={styles.categoryTitle}>
        {COMPONENT_LABELS.CHAT_ROOM}
      </Typography>
      <Box sx={styles.chatRoomOptions}>
        {options.map((option) => {
          const isSelected = selectedChatRooms.has(option.id);
          return (
            <Box key={option.id} sx={styles.chatRoomOption}>
              <Checkbox
                checked={isSelected}
                onChange={() => onToggle(option.id)}
                sx={styles.checkbox}
              />
              <Typography sx={styles.chatRoomLabel}>{option.label}</Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default ChatRoomSection;

import { Box, Typography, Checkbox } from '@mui/material';
import { useTheme } from '@mui/material';
import { ComponentLabels, ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { ChatRoomOption } from '../../mock-data/chat-room';

interface ChatRoomSectionProps {
  options: ChatRoomOption[];
  selectedChatRooms: Set<string>;
  onToggle: (optionId: string) => void;
}

const useChatRoomSectionStyles = () => {
  const theme = useTheme();

  return {
    categorySection: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1.5),
    },
    categoryTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 500,
      lineHeight: 1.5,
    },
    chatRoomOptions: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(0.5),
    },
    chatRoomOption: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    checkbox: {
      color: ComponentColors.TEXT_WHITE,
      padding: theme.spacing(0.5),
      '&.Mui-checked': {
        color: themeColors.green,
      },
      '& .MuiSvgIcon-root': {
        fontSize: '18px',
      },
    },
    chatRoomLabel: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '13px',
      fontWeight: 400,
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
        {ComponentLabels.CHAT_ROOM}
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

import { Box, Typography, Checkbox } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { ChatRoomOption } from '../../mock-data/chat-room';
import { useChatRoomSectionStyles } from './ChatRoomFilters.styles';

interface ChatRoomSectionProps {
  options: ChatRoomOption[];
  selectedChatRooms: Set<string>;
  onToggle: (optionId: string) => void;
}

const ChatRoomSection = ({
  options,
  selectedChatRooms,
  onToggle,
}: ChatRoomSectionProps) => {
  const styles = useChatRoomSectionStyles();

  return (
    <Box sx={styles.categorySection}>
      <Typography variant="body2" sx={styles.categoryTitle}>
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
              <Typography variant="body2" sx={styles.chatRoomLabel}>
                {option.label}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default ChatRoomSection;

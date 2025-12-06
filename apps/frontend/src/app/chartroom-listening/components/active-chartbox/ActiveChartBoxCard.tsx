import { useMemo } from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { ChatroomStocksNewsChat } from '@ef-workspace/shared-utility';
import { useActiveChartBoxCardStyles } from './ActiveChartBox.styles';

interface ActiveChartBoxCardProps {
  message: ChatroomStocksNewsChat;
  isLast: boolean;
}

// Parse message_text JSON to extract English text
const parseMessageText = (messageText: string): string => {
  try {
    const parsed = JSON.parse(messageText);
    // Return English text if available, otherwise return content
    return parsed.text_en || parsed.content || messageText;
  } catch {
    // If not JSON, return as is
    return messageText;
  }
};

// Format timestamp for display
const formatMessageTime = (messageTime: string): string => {
  try {
    const date = new Date(messageTime);
    if (isNaN(date.getTime())) {
      return messageTime;
    }
    // Format as "YYYY-MM-DD HH:MM A.M./P.M."
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'P.M.' : 'A.M.';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    const hoursStr = String(hours).padStart(2, '0');
    return `${year}-${month}-${day} ${hoursStr}:${minutes} ${ampm}`;
  } catch {
    return messageTime;
  }
};

const ActiveChartBoxCard = ({ message, isLast }: ActiveChartBoxCardProps) => {
  const styles = useActiveChartBoxCardStyles();

  // Extract English text from message_text
  const englishText = useMemo(() => {
    if (!message.message_text) return '';
    return parseMessageText(message.message_text);
  }, [message.message_text]);

  // Format timestamp
  const formattedTime = useMemo(() => {
    if (!message.message_time) return '';
    return formatMessageTime(message.message_time);
  }, [message.message_time]);

  // Get username or fallback
  const username = message.username || 'Anonymous';

  return (
    <>
      <Box sx={styles.postContainer}>
        {/* User Info */}
        <Box sx={styles.userInfo}>
          <Avatar sx={styles.avatar}>{username.charAt(0).toUpperCase()}</Avatar>
          <Box sx={styles.userDetails}>
            <Typography variant="body2" sx={styles.username}>
              {username}
            </Typography>
          </Box>
          <Typography variant="body2" sx={styles.timestamp}>
            {formattedTime}
          </Typography>
        </Box>

        {/* Post Content */}
        <Box sx={styles.postContent}>
          <Typography variant="body2" sx={styles.headline}>
            {englishText}
          </Typography>
          {message.source && (
            <Typography variant="body2" sx={styles.source}>
              {message.source}
            </Typography>
          )}
        </Box>

        {/* Engagement Metrics */}
        <Box sx={styles.engagementContainer}>
          <Box sx={styles.voteContainer}>
            <Icon
              path={COMPONENT_ICONS.ARROW_UP}
              size={0.9}
              color={themeColors.green}
            />
            <Typography variant="body2" sx={styles.upvoteCount}>
              {message.likes_count ?? 0}
            </Typography>
          </Box>
          <Box sx={styles.voteContainer}>
            <Icon
              path={COMPONENT_ICONS.ARROW_DOWN}
              size={0.9}
              color={themeColors.white}
            />
            <Typography variant="body2" sx={styles.downvoteCount}>
              {message.dislikes_count ?? 0}
            </Typography>
          </Box>
        </Box>
      </Box>
      {!isLast && <Box sx={styles.separatorLine} />}
    </>
  );
};

export default ActiveChartBoxCard;

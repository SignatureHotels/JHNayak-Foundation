import { useMemo } from 'react';
import { Box, Typography, Avatar } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { ChatroomStocksChatSentiments } from '@ef-workspace/shared-utility';
import { useActiveChartBoxCardStyles } from './ActiveChartBox.styles';

interface ActiveChartBoxCardProps {
  message: ChatroomStocksChatSentiments;
  isLast: boolean;
}

// Parse message_text to extract English text only
// message_text can be either a JSON string or already parsed object
const parseMessageText = (messageText: string | object | null | undefined): string => {
  if (!messageText) return '';

  try {
    // If it's already an object (parsed from DB), use it directly
    let parsed: { text_en?: string; lang?: string; content?: string };

    if (typeof messageText === 'object') {
      parsed = messageText as { text_en?: string; lang?: string; content?: string };
    } else if (typeof messageText === 'string') {
      parsed = JSON.parse(messageText);
    } else {
      return String(messageText);
    }

    // Priority 1: Look for explicit English field
    if (parsed.text_en) return parsed.text_en;
    // Priority 2: Check if content is in English by checking lang field
    if (parsed.lang === 'en' && parsed.content) return parsed.content;
    // Priority 3: If lang is not 'en' (e.g., 'zh' for Chinese), return empty string
    if (parsed.lang && parsed.lang !== 'en') {
      // Don't show Chinese or other non-English text
      return '';
    }
    // Priority 4: If no lang field but content exists, assume it might be English
    if (parsed.content) return parsed.content;
    // Fallback - convert to string safely
    return typeof messageText === 'string' ? messageText : '';
  } catch {
    // If parsing fails and it's a string, return it
    return typeof messageText === 'string' ? messageText : '';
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

  // Format timestamp - use analyzed_at field
  const formattedTime = useMemo(() => {
    if (!message.analyzed_at) return '';
    return formatMessageTime(message.analyzed_at);
  }, [message.analyzed_at]);

  // Get username from message_author field
  const username = message.message_author || 'Anonymous';

  return (
    <>
      <Box
        sx={{
          ...styles.postContainer,
          cursor: message.source_url ? 'pointer' : 'default',
          transition: 'background-color 0.2s',
          '&:hover': {
            backgroundColor: message.source_url ? 'rgba(255, 255, 255, 0.03)' : 'inherit'
          }
        }}
        onClick={() => {
          if (message.source_url) {
            window.open(message.source_url, '_blank');
          }
        }}
      >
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
          {message.source_name && (
            <Typography variant="body2" sx={styles.source}>
              {message.source_name}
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
              {message.count_likes ?? 0}
            </Typography>
          </Box>
          <Box sx={styles.voteContainer}>
            <Icon
              path={COMPONENT_ICONS.ARROW_DOWN}
              size={0.9}
              color={themeColors.white}
            />
            <Typography variant="body2" sx={styles.downvoteCount}>
              {message.count_dislikes ?? 0}
            </Typography>
          </Box>
        </Box>
      </Box>
      {!isLast && <Box sx={styles.separatorLine} />}
    </>
  );
};

export default ActiveChartBoxCard;

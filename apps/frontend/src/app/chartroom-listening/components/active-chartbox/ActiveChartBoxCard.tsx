import { useState, useMemo, memo } from 'react';
import { Box, Typography, Avatar, IconButton, Popover, Modal, Button, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { mdiDotsVertical, mdiArrowExpandAll, mdiClose } from '@mdi/js';
import { COMPONENT_ICONS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { ChatroomStocksChatSentiments } from '@ef-workspace/shared-utility';
import { useActiveChartBoxCardStyles } from './ActiveChartBox.styles';
import { useToast } from '../../../../providers/ToastProvider';

interface ActiveChartBoxCardProps {
  message: ChatroomStocksChatSentiments;
  isLast: boolean;
  isModal?: boolean;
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

const ActiveChartBoxCard = ({ message, isLast, isModal = false }: ActiveChartBoxCardProps) => {
  const styles = useActiveChartBoxCardStyles();
  const { showToast } = useToast();

  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [isExpandModalOpen, setExpandModalOpen] = useState(false);

  const handleMenuOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = (event?: unknown, reason?: 'backdropClick' | 'escapeKeyDown') => {
    if (event && (event as React.MouseEvent).stopPropagation) {
      (event as React.MouseEvent).stopPropagation();
    }
    setAnchorEl(null);
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    const textToCopy = `${englishText}\n\nSource: ${message.source_url || message.source_name || 'N/A'}`;
    navigator.clipboard.writeText(textToCopy);
    showToast('Comment and link copied to clipboard', 'success');
    handleMenuClose();
  };

  const handleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandModalOpen(true);
    handleMenuClose();
  };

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
            <Typography variant="body2" sx={{
              ...styles.username,
              fontSize: isModal ? '0.95rem' : '0.875rem',
            }}>
              {username}
            </Typography>
          </Box>
          <Box className="card-actions" sx={styles.cardActionsContainer}>
            <IconButton
              size="small"
              sx={styles.actionButton}
              onClick={handleMenuOpen}
            >
              <Icon path={mdiDotsVertical} size={0.8} />
            </IconButton>
          </Box>
        </Box>

        {/* Post Content */}
        <Box sx={styles.postContent}>
          <Typography variant="body2" sx={{
            ...styles.headline,
            fontSize: isModal ? '1rem' : '0.875rem',
            lineHeight: isModal ? 1.6 : 1.4,
          }}>
            {englishText}
          </Typography>
          <Box sx={styles.sourceContainer}>
            {message.source_name && (
              <Typography variant="body2" sx={{
                ...styles.source,
                fontSize: isModal ? '0.8rem' : '0.75rem',
              }}>
                {message.source_name}
              </Typography>
            )}
            {message.source_name && formattedTime && (
              <Typography variant="body2" sx={{
                ...styles.timestamp,
                fontSize: isModal ? '0.8rem' : '0.75rem',
              }}>
                •
              </Typography>
            )}
            {formattedTime && (
              <Typography variant="body2" sx={{
                ...styles.timestamp,
                fontSize: isModal ? '0.8rem' : '0.75rem',
              }}>
                {formattedTime}
              </Typography>
            )}
          </Box>
        </Box>

        {/* Engagement Metrics */}
        <Box sx={styles.engagementContainer}>
          <Box sx={styles.voteContainer}>
            <Icon
              path={COMPONENT_ICONS.ARROW_UP}
              size={0.9}
              color={themeColors.green}
            />
            <Typography variant="body2" sx={{
              ...styles.upvoteCount,
              fontSize: isModal ? '0.95rem' : '0.875rem',
            }}>
              {message.count_likes ?? 0}
            </Typography>
          </Box>
          <Box sx={styles.voteContainer}>
            <Icon
              path={COMPONENT_ICONS.ARROW_DOWN}
              size={0.9}
              color={themeColors.white}
            />
            <Typography variant="body2" sx={{
              ...styles.downvoteCount,
              fontSize: isModal ? '0.95rem' : '0.875rem',
            }}>
              {message.count_dislikes ?? 0}
            </Typography>
          </Box>
        </Box>
      </Box>
      {!isLast && <Box sx={styles.separatorLine} />}

      {/* Action Menu Popover */}
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: styles.menuPaper
        }}
      >
        <Box sx={styles.menuAction} onClick={handleExpand}>
          <Icon path={mdiArrowExpandAll} size={0.7} />
          <Typography variant="body2">Expand</Typography>
        </Box>
        <Box sx={styles.menuAction} onClick={handleCopy}>
          <Icon path={COMPONENT_ICONS.COPY} size={0.7} />
          <Typography variant="body2">Copy</Typography>
        </Box>
      </Popover>

      {/* Expand Modal */}
      <Modal
        open={isExpandModalOpen}
        onClose={() => setExpandModalOpen(false)}
        aria-labelledby="expand-comment-modal"
      >
        <Box sx={styles.expandModal}>
          <Box sx={styles.modalHeader}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>Comment Details</Typography>
            <IconButton
              size="small"
              onClick={() => setExpandModalOpen(false)}
              sx={{ color: alpha(themeColors.white, 0.7) }}
            >
              <Icon path={mdiClose} size={0.8} />
            </IconButton>
          </Box>

          <Box sx={styles.modalBody}>
            {/* User Details in Modal */}
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 1 }}>
              <Avatar sx={styles.avatar}>{username.charAt(0).toUpperCase()}</Avatar>
              <Box>
                <Typography variant="body2" sx={{ color: themeColors.white, fontWeight: 500 }}>
                  {username}
                </Typography>
                <Typography variant="caption" sx={{ color: alpha(themeColors.white, 0.5), fontSize: '0.75rem' }}>
                  {message.source_name ? `${message.source_name} • ` : ''}{formattedTime}
                </Typography>
              </Box>
            </Box>

            <Typography sx={styles.modalComment}>
              {englishText}
            </Typography>

            {/* Engagement in Modal */}
            <Box sx={{ display: 'flex', gap: 3, mt: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Icon path={COMPONENT_ICONS.ARROW_UP} size={0.9} color={themeColors.green} />
                <Typography variant="body2" sx={{ color: themeColors.green }}>
                  {message.count_likes ?? 0}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Icon path={COMPONENT_ICONS.ARROW_DOWN} size={0.9} color={themeColors.white} />
                <Typography variant="body2" sx={{ color: themeColors.white }}>
                  {message.count_dislikes ?? 0}
                </Typography>
              </Box>
            </Box>

            {message.source_url && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" sx={{ color: alpha(themeColors.white, 0.5), display: 'block', mb: 0.5 }}>
                  Original Source:
                </Typography>
                <a
                  href={message.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'inherit', textDecoration: 'none' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <Typography sx={styles.modalLink}>
                    {message.source_url}
                  </Typography>
                </a>
              </Box>
            )}
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export default memo(ActiveChartBoxCard);

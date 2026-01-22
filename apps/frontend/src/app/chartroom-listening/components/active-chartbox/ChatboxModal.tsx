import { useMemo } from 'react';
import { Box, Modal, IconButton, Typography, alpha, useTheme, CircularProgress } from '@mui/material';
import Icon from '@mdi/react';
import { mdiClose } from '@mdi/js';
import { ChatroomStocksChatSentiments } from '@ef-workspace/shared-utility';
import { themeColors } from '../../../../theme/palette';
import ActiveChartBoxHeader from './ActiveChartBoxHeader';
import ActiveChartBoxCard from './ActiveChartBoxCard';

interface ChatboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatroomStocksChatSentiments[];
  isLoading?: boolean;
  onSelectFilter?: (value: string) => void;
  totalComments: number;
  displayedCount?: number;
  isBarFilterActive?: boolean;
  onClearBarFilter?: () => void;
  isOverrideActive?: boolean;
  onClearOverrideMessages?: () => void;
  isModal?: boolean;
}

const ChatboxModal = ({
  isOpen,
  onClose,
  messages,
  isLoading = false,
  onSelectFilter,
  totalComments,
  displayedCount,
  isBarFilterActive = false,
  onClearBarFilter,
  isOverrideActive = false,
  onClearOverrideMessages,
  isModal = true,
}: ChatboxModalProps) => {
  const theme = useTheme();

  const modalStyles = useMemo(
    () => ({
      overlay: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      },
      modalContainer: {
        position: 'relative' as const,
        width: '95%',
        height: '95vh',
        maxWidth: '1200px',
        backgroundColor: themeColors.black,
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        borderRadius: '8px',
        display: 'flex',
        flexDirection: 'column' as const,
        boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
        outline: 'none',
      },
      headerWrapper: {
        flexShrink: 0,
        borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      },
      contentWrapper: {
        flex: 1,
        overflowY: 'auto' as const,
        overflowX: 'hidden' as const,
        '&::-webkit-scrollbar': {
          width: '8px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb:hover': {
          backgroundColor: 'rgba(255, 255, 255, 0.3)',
        },
      },
      loadingContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        minHeight: '300px',
      },
      emptyContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        minHeight: '300px',
        color: alpha(themeColors.white, 0.5),
      },
    }),
    []
  );

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      aria-labelledby="chatbox-fullscreen-modal"
      sx={modalStyles.overlay}
    >
      <Box sx={modalStyles.modalContainer}>
        {/* Header */}
        <Box sx={modalStyles.headerWrapper}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: theme.spacing(1.2, 2), gap: theme.spacing(1) }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <ActiveChartBoxHeader
                totalComments={totalComments}
                displayedCount={displayedCount}
                onSelectFilter={onSelectFilter}
                isBarFilterActive={isBarFilterActive}
                onClearBarFilter={onClearBarFilter}
                isOverrideActive={isOverrideActive}
                onClearOverrideMessages={onClearOverrideMessages}
                onFullscreen={undefined}
                isModal={isModal}
              />
            </Box>
            <IconButton
              onClick={onClose}
              size="small"
              sx={{
                color: alpha(themeColors.white, 0.7),
                padding: '6px 8px',
                flexShrink: 0,
                '&:hover': {
                  color: themeColors.white,
                  backgroundColor: alpha(themeColors.white, 0.1),
                },
              }}
              aria-label="close"
            >
              <Icon path={mdiClose} size={0.75} />
            </IconButton>
          </Box>
        </Box>

        {/* Content */}
        <Box sx={modalStyles.contentWrapper}>
          {isLoading ? (
            <Box sx={modalStyles.loadingContainer}>
              <CircularProgress size={40} sx={{ color: themeColors.white }} />
            </Box>
          ) : messages.length > 0 ? (
            <Box>
              {messages.map((message, index) => (
                <ActiveChartBoxCard
                  key={`${message.message_id}-${index}`}
                  message={message}
                  isLast={index === messages.length - 1}
                  isModal={isModal}
                />
              ))}
            </Box>
          ) : (
            <Box sx={modalStyles.emptyContainer}>
              <Typography variant="body2">No comments available</Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Modal>
  );
};

export default ChatboxModal;

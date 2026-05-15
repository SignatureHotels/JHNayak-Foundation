import { useState } from 'react';
import { Box, Typography, IconButton, Popover, Modal, Button } from '@mui/material';
import Icon from '@mdi/react';
import { mdiDotsVertical, mdiDeleteOutline } from '@mdi/js';
import { useAIChartBotStyles } from './AIChatBot.styles';
import { ChatroomAiChatInteractions } from '@ef-workspace/shared-utility';
import { format } from 'date-fns';
import { getSafeDate } from '../../../../utils';
import { useDeleteChatroomAiChatInteraction } from '../../../../api-hooks/chatroom-listening/useChatroomAiChatInteractions';

interface AIChatBotHistorySidebarProps {
    history: ChatroomAiChatInteractions[];
    onSelect: (interaction: ChatroomAiChatInteractions) => void;
    currentId?: string;
    onNewChat: () => void;
}

const AIChatBotHistorySidebar = ({
    history,
    onSelect,
    currentId,
    onNewChat
}: AIChatBotHistorySidebarProps) => {
    const styles = useAIChartBotStyles();
    const { mutate: deleteSession } = useDeleteChatroomAiChatInteraction();

    // Menu state
    const [menuAnchorEl, setMenuAnchorEl] = useState<HTMLElement | null>(null);
    const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
    const [selectedSessionText, setSelectedSessionText] = useState<string | null>(null);

    // Modal state
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, sessionId: string, sessionText: string) => {
        event.stopPropagation();
        setMenuAnchorEl(event.currentTarget);
        setSelectedSessionId(sessionId);
        setSelectedSessionText(sessionText);
    };

    const handleMenuClose = () => {
        setMenuAnchorEl(null);
    };

    const handleDeleteClick = () => {
        handleMenuClose();
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (selectedSessionId) {
            deleteSession(selectedSessionId);
            // If deleting the currently active session, start a new chat
            if (currentId === selectedSessionId) {
                onNewChat();
            }
        }
        setIsDeleteModalOpen(false);
    };

    return (
        <Box sx={styles.sidebarContainer}>
            <Box sx={styles.sidebarHeader}>
                <Typography variant="subtitle2">Chat History</Typography>
                <Box
                    component="span"
                    sx={styles.newChatButton}
                    onClick={onNewChat}
                >
                    New Chat
                </Box>
            </Box>
            <Box sx={styles.sidebarList}>
                {history.map((item) => (
                    <Box
                        key={item.session_id}
                        className="sidebar-item"
                        sx={{
                            ...styles.sidebarItem,
                            ...(currentId === item.session_id ? {
                                ...styles.sidebarItemActive,
                                backgroundColor: 'rgba(255, 255, 255, 0.1)', // Explicit background for active
                                borderLeft: '3px solid #00AF8E'
                            } : {})
                        }}
                        onClick={() => onSelect(item)}
                    >
                        <Box sx={styles.sidebarItemActions} className="sidebar-item-actions">
                            <IconButton
                                size="small"
                                sx={styles.actionButton}
                                onClick={(e) => handleMenuOpen(e, item.session_id || '', item.message_text || '')}
                            >
                                <Icon path={mdiDotsVertical} size={0.8} />
                            </IconButton>
                        </Box>

                        <Typography
                            variant="body2"
                            sx={{
                                color: 'white',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                fontSize: '0.85rem',
                                paddingRight: '24px' // Space for three dots
                            }}
                        >
                            {item.message_text}
                        </Typography>
                        <Typography variant="caption" sx={styles.sidebarItemTime}>
                            {(() => {
                              if (!item.message_time) return '';
                              const d = getSafeDate(item.message_time);
                              if (!d || Number.isNaN(d.getTime())) return '';
                              return format(d, 'MMM d, h:mm a');
                            })()}
                        </Typography>
                    </Box>
                ))}
            </Box>

            {/* Actions Menu */}
            <Popover
                open={Boolean(menuAnchorEl)}
                anchorEl={menuAnchorEl}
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
                    sx: {
                        backgroundColor: '#1E1E1E',
                        backgroundImage: 'none',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                    }
                }}
            >
                <Box sx={styles.deleteMenuButton} onClick={handleDeleteClick}>
                    <Icon path={mdiDeleteOutline} size={0.7} className="delete-icon" />
                    <Typography variant="body2">Delete</Typography>
                </Box>
            </Popover>

            {/* Delete Confirmation Modal */}
            <Modal
                open={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                aria-labelledby="delete-chat-modal"
            >
                <Box sx={styles.confirmationModal}>
                    <Typography variant="h6" sx={styles.modalHeader}>
                        Delete chat?
                    </Typography>
                    <Typography variant="body2" sx={styles.modalBody}>
                        This will delete <strong>{selectedSessionText}</strong>.
                    </Typography>
                    <Box sx={styles.modalFooter}>
                        <Button
                            variant="outlined"
                            onClick={() => setIsDeleteModalOpen(false)}
                            sx={styles.cancelButton}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            onClick={confirmDelete}
                            sx={styles.deleteButton}
                        >
                            Delete
                        </Button>
                    </Box>
                </Box>
            </Modal>
        </Box>
    );
};

export default AIChatBotHistorySidebar;

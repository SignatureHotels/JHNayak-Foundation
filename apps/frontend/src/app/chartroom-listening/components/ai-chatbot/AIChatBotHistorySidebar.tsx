import { Box, Typography } from '@mui/material';
import { useAIChartBotStyles } from './AIChatBot.styles';
import { ChatroomAiChatInteractions } from '@ef-workspace/shared-utility';
import { format } from 'date-fns';
import { getSafeDate } from '../../../../utils';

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
                        key={item.chat_id}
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
                        <Typography
                            variant="body2"
                            sx={{
                                color: 'white',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                fontSize: '0.85rem'
                            }}
                        >
                            {item.message_text}
                        </Typography>
                        <Typography variant="caption" sx={styles.sidebarItemTime}>
                            {item.message_time ? format(getSafeDate(item.message_time), 'MMM d, h:mm a') : ''}
                        </Typography>
                    </Box>
                ))}
            </Box>
        </Box>
    );
};

export default AIChatBotHistorySidebar;

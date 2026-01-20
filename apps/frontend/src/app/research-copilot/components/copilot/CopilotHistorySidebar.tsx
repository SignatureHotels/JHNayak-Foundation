import { Box, Typography } from '@mui/material';
import { useCopilotStyles } from './Copilot.styles';
import { format } from 'date-fns';
import { getSafeDate } from '../../../../utils';

export interface SidebarHistoryItem {
    id: string;
    text: string;
    timestamp: string;
    session_id?: string;
    originalItem?: any;
}

interface CopilotHistorySidebarProps {
    history: SidebarHistoryItem[];
    onSelect: (item: SidebarHistoryItem) => void;
    currentId?: string;
    onNewChat: () => void;
}

const CopilotHistorySidebar = ({
    history,
    onSelect,
    currentId,
    onNewChat
}: CopilotHistorySidebarProps) => {
    const styles = useCopilotStyles();

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
            <Box sx={styles.sidebarHeader}>
                <Typography variant="subtitle2" sx={{ color: 'white' }}>Chat History</Typography>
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
                        key={item.id}
                        sx={{
                            ...styles.sidebarItem,
                            ...(currentId === item.id ? styles.sidebarItemActive : {})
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
                            {item.text}
                        </Typography>
                        <Typography variant="caption" sx={styles.sidebarItemTime}>
                            {item.timestamp ? format(getSafeDate(item.timestamp), 'MMM d, h:mm a') : ''}
                        </Typography>
                    </Box>
                ))}
            </Box>
        </Box>
    );
};

export default CopilotHistorySidebar;

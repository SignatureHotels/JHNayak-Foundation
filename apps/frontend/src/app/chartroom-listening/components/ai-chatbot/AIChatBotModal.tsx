import { Dialog, Box, IconButton, CircularProgress } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import AIChartBotContent from './AIChatBotContent';
import AIChartBotHeader from './AIChatBotHeader';
import { useAIChartBotModalStyles } from './AIChatBot.styles';
import { ChatMessage } from '../../mock-data/ai-chatbot';
import { themeColors } from '../../../../theme/palette';
import { ChatroomAiChatInteractions } from '@ef-workspace/shared-utility';
import AIChatBotHistorySidebar from './AIChatBotHistorySidebar';

interface AIChatBotModalProps {
    open: boolean;
    onClose: () => void;
    messages: ChatMessage[];
    isLoading: boolean;
    onSend: (message: string) => void;
    ticker: string;
    stockId: number;
    history?: ChatroomAiChatInteractions[];
    activeChatId?: string;
    onHistorySelect?: (interaction: ChatroomAiChatInteractions) => void;
    onNewChat?: () => void;
    isSwitchingSession?: boolean;
    onRefreshSession?: () => void;
}

const AIChatBotModal = ({
    open,
    onClose,
    messages,
    isLoading,
    onSend,
    ticker,
    stockId,
    history = [],
    activeChatId,
    onHistorySelect,
    onNewChat,
    isSwitchingSession,
    onRefreshSession
}: AIChatBotModalProps) => {
    const styles = useAIChartBotModalStyles();

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="xl"
            fullWidth
            sx={styles.dialog}
            PaperProps={{
                sx: styles.dialogPaper,
            }}
        >
            <Box sx={styles.container}>
                <Box sx={styles.mainWrapper}>
                    {/* Sidebar */}
                    <AIChatBotHistorySidebar
                        history={history}
                        onSelect={onHistorySelect || (() => { })}
                        currentId={activeChatId}
                        onNewChat={onNewChat || (() => { })}
                    />

                    {/* Main Content Area */}
                    <Box style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
                        {/* Header with Close Button instead of Fullscreen */}
                        <Box sx={styles.header}>
                            <AIChartBotHeader />
                            <IconButton onClick={onClose} sx={styles.closeButton}>
                                <Icon path={COMPONENT_ICONS.CLOSE} size={1} color={themeColors.white} />
                            </IconButton>
                        </Box>

                        {/* Reusing Content */}
                        <AIChartBotContent
                            messages={messages}
                            isLoading={isLoading}
                            isSwitchingSession={isSwitchingSession}
                            onSend={onSend}
                            ticker={ticker}
                            stockId={stockId}
                            onRefreshSession={onRefreshSession}
                        />
                        {isSwitchingSession && (
                            <Box sx={styles.loadingOverlay}>
                                <CircularProgress size={40} sx={{ color: '#00af8e' }} />
                            </Box>
                        )}
                    </Box>
                </Box>
            </Box>
        </Dialog>
    );
};

export default AIChatBotModal;

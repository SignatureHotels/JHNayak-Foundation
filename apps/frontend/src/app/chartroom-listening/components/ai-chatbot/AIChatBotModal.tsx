import { Dialog, Box, IconButton, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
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
    onNewChat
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
            <CardLayout variant="black" sx={styles.container}>
                {/* Sidebar */}
                <AIChatBotHistorySidebar
                    history={history}
                    onSelect={onHistorySelect || (() => { })}
                    currentId={activeChatId}
                    onNewChat={onNewChat || (() => { })}
                />

                {/* Main Content Area */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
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
                        onSend={onSend}
                        ticker={ticker}
                        stockId={stockId}
                    />
                </div>
            </CardLayout>
        </Dialog>
    );
};

export default AIChatBotModal;

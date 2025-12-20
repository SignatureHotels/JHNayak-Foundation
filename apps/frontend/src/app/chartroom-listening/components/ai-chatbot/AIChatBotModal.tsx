import { Dialog, Box, IconButton, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import AIChartBotContent from './AIChatBotContent';
import AIChartBotHeader from './AIChatBotHeader';
import { useAIChartBotModalStyles } from './AIChatBot.styles';
import { ChatMessage } from '../../mock-data/ai-chatbot';
import { themeColors } from '../../../../theme/palette';

interface AIChatBotModalProps {
    open: boolean;
    onClose: () => void;
    messages: ChatMessage[];
    isLoading: boolean;
    onSend: (message: string) => void;
    ticker: string;
}

const AIChatBotModal = ({
    open,
    onClose,
    messages,
    isLoading,
    onSend,
    ticker,
}: AIChatBotModalProps) => {
    const styles = useAIChartBotModalStyles();

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            sx={styles.dialog}
            PaperProps={{
                sx: styles.dialogPaper,
            }}
        >
            <CardLayout variant="black" sx={styles.container}>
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
                />
            </CardLayout>
        </Dialog>
    );
};

export default AIChatBotModal;

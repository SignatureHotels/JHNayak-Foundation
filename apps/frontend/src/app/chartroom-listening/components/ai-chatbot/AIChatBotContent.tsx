import { useRef, useEffect } from 'react';
import { Box, Typography, alpha } from '@mui/material';
import AIChartBotMessage from './AIChatBotMessage';
import AIChartBotInput from './AIChatBotInput';
import { useAIChartBotStyles } from './AIChatBot.styles';
import { ChatMessage } from '../../mock-data/ai-chatbot';
import { themeColors } from '../../../../theme/palette';

interface AIChatBotContentProps {
    messages: ChatMessage[];
    isLoading: boolean;
    onSend: (message: string) => void;
    ticker: string;
    stockId: number;
}

const AIChatBotContent = ({
    messages,
    isLoading,
    onSend,
    ticker,
    stockId,
}: AIChatBotContentProps) => {
    const styles = useAIChartBotStyles();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        if (messages.length > 0 || isLoading) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isLoading]);

    const suggestedQuestions = [
        'What is the current sentiment around this stock?',
        'How has sentiment changed over the last week?',
        'Is discussion volume abnormal?',
        'Is this a one-day spike or sustained activity?',
        'Is discussion increasing or fading?',
    ];

    return (
        <>
            <Box sx={styles.messagesContainer}>
                {messages.length === 0 && !isLoading && (
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '100%',
                            padding: 3,
                        }}
                    >
                        <Typography
                            variant="body2"
                            sx={{
                                color: alpha(themeColors.white, 0.5),
                                textAlign: 'center',
                            }}
                        >
                            Ask me anything about {ticker || 'this stock'}
                        </Typography>
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 1,
                                width: '100%',
                                maxWidth: '400px',
                            }}
                        >
                            {suggestedQuestions.map((question) => (
                                <Box
                                    key={question}
                                    onClick={() => onSend(question)}
                                    sx={{
                                        padding: 1.5,
                                        backgroundColor: alpha(themeColors.white, 0.05),
                                        borderRadius: 1,
                                        cursor: 'pointer',
                                        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
                                        transition: 'all 0.2s',
                                        '&:hover': {
                                            backgroundColor: alpha(themeColors.white, 0.1),
                                            borderColor: alpha(themeColors.white, 0.2),
                                        },
                                    }}
                                >
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: alpha(themeColors.white, 0.7),
                                            fontSize: '12px',
                                        }}
                                    >
                                        {question}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    </Box>
                )}
                {messages.map((msg) => (
                    <AIChartBotMessage key={msg.id} message={msg} stockId={stockId} />
                ))}
                {isLoading && (
                    <AIChartBotMessage
                        message={{
                            id: 'loading',
                            text: 'Thinking...',
                            sender: 'ai',
                            timestamp: '',
                        }}
                    />
                )}
                <div ref={messagesEndRef} />
            </Box>

            <AIChartBotInput onSend={onSend} disabled={isLoading} />
        </>
    );
};

export default AIChatBotContent;

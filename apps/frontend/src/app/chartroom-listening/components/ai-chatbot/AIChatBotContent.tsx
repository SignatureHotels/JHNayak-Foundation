import { useRef, useEffect, useState } from 'react';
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
    onLoadMore?: () => void;
    hasMore?: boolean;
}

const AIChatBotContent = ({
    messages,
    isLoading,
    onSend,
    ticker,
    stockId,
    onLoadMore,
    hasMore,
}: AIChatBotContentProps) => {
    const styles = useAIChartBotStyles();
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const lastMessageRef = useRef<HTMLDivElement>(null);

    // Auto-scroll logic
    useEffect(() => {
        if (isLoading) {
            // While loading (Thinking), scroll to the bottom to see the indicator
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        } else if (messages.length > 0) {
            const lastMessage = messages[messages.length - 1];
            if (lastMessage.sender === 'ai') {
                // When an AI response arrives, scroll to the top of it
                lastMessageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else {
                // When user sends a message, scroll to bottom
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }, [messages, isLoading]);

    const suggestedQuestions = [
        'What is the current sentiment around this stock?',
        'How has sentiment changed over the last week?',
        'Is discussion volume abnormal?',
        'Is this a one-day spike or sustained activity?',
        'Is discussion increasing or fading?',
    ];

    // Dynamic Loading Text Logic
    const [loadingText, setLoadingText] = useState('Analyzing Request...');

    useEffect(() => {
        if (!isLoading) {
            setLoadingText('Analyzing Request...');
            return;
        }

        const messages = [
            'Analyzing Request...',
            'Scanning Market Data...',
            'Checking Sentiment Trends...',
            'Synthesizing Insights...'
        ];

        let currentIndex = 0;
        const interval = setInterval(() => {
            if (currentIndex < messages.length - 1) {
                currentIndex++;
                setLoadingText(messages[currentIndex]);
            } else {
                clearInterval(interval);
            }
        }, 5000); // Change every 5 seconds

        return () => clearInterval(interval);
    }, [isLoading]);

    // Infinite Scroll Logic
    const observerTarget = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && onLoadMore && !isLoading) {
                    onLoadMore();
                }
            },
            { threshold: 0.1 }
        );

        if (observerTarget.current) {
            observer.observe(observerTarget.current);
        }

        return () => observer.disconnect();
    }, [hasMore, onLoadMore, isLoading]);

    return (
        <>
            <Box sx={styles.messagesContainer}>
                {/* Sentinel for infinite scroll */}
                {hasMore && (
                    <Box ref={observerTarget} sx={{ display: 'flex', justifyContent: 'center', p: 1, minHeight: '20px' }}>
                        <Typography variant="caption" sx={{ color: alpha(themeColors.white, 0.5) }}>
                            Loading history...
                        </Typography>
                    </Box>
                )}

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
                {messages.map((msg, index) => (
                    <Box key={msg.id} ref={index === messages.length - 1 ? lastMessageRef : null}>
                        <AIChartBotMessage message={msg} stockId={stockId} />
                    </Box>
                ))}
                {isLoading && (
                    <AIChartBotMessage
                        message={{
                            id: 'loading',
                            text: loadingText,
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

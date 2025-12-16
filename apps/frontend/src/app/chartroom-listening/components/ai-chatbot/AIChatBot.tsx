import { useState, useMemo, useRef, useEffect } from 'react';
import { Box, Typography, alpha } from '@mui/material';
import { useSearchParams } from 'react-router';
import { CardLayout } from '../../../../components/card-layout';
import AIChartBotHeader from './AIChatBotHeader';
import AIChartBotMessage from './AIChatBotMessage';
import AIChartBotInput from './AIChatBotInput';
import { useAIChartBotStyles } from './AIChatBot.styles';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { postChatSentiment } from '../../../../api/chatroom-listening/chatroom-listening';
import { ChatMessage } from '../../mock-data/ai-chatbot';
import { themeColors } from '../../../../theme/palette';
import apiClient from '../../../../utils/api-client';

const AIChartBot = () => {
  const styles = useAIChartBotStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch portfolio stocks to get stockId from ticker
  const { data: portfolioStocks } = usePortfolioStocksDetails(1);

  // Find stockId from ticker, default to 1 for testing
  const stockId = useMemo<number>(() => {
    if (!ticker || !portfolioStocks || portfolioStocks.length === 0) {
      return 1; // Default stockId for testing
    }
    const stock = portfolioStocks.find(
      (s) => s.ticker?.toLowerCase() === ticker.toLowerCase()
    );
    return stock?.stock_id ?? 1; // Default to 1 if stock not found
  }, [ticker, portfolioStocks]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (message: string) => {
    if (!message.trim() || isLoading) return;

    // Add user message to chat
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      text: message,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Call AI API
      const response = await postChatSentiment(apiClient, {
        question: message,
        stock_id: stockId,
        user_mode: 'business',
      });

      // Add AI response to chat
      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        text: response.answer,
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error: any) {
      console.error('Failed to get AI response:', error);
      if (error.response) {
        console.error('Error Response Data:', JSON.stringify(error.response.data, null, 2));
        console.error('Error Status:', error.response.status);
      }

      // Add error message
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        text: 'Sorry, I encountered an error processing your request. Please try again.',
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestedQuestions = [
    'What caused the recent price movement?',
    'How is the sentiment for this stock?',
    'What are the key risks?',
    'Should I buy or sell?',
  ];

  return (
    <CardLayout variant="black" sx={styles.container}>
      <AIChartBotHeader />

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
                  onClick={() => handleSend(question)}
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
        {messages.map((message) => (
          <AIChartBotMessage key={message.id} message={message} />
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

      <AIChartBotInput onSend={handleSend} disabled={isLoading} />
    </CardLayout>
  );
};

export default AIChartBot;

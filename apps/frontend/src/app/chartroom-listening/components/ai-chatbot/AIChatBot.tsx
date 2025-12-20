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

// ... imports already there ...
import AIChatBotContent from './AIChatBotContent';
import AIChatBotModal from './AIChatBotModal';

const AIChartBot = () => {
  const styles = useAIChartBotStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  // messagesEndRef moved to Content component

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

  return (
    <>
      <CardLayout variant="black" sx={styles.container}>
        <AIChartBotHeader onFullscreenClick={() => setIsFullscreen(true)} />
        <AIChatBotContent
          messages={messages}
          isLoading={isLoading}
          onSend={handleSend}
          ticker={ticker}
        />
      </CardLayout>

      <AIChatBotModal
        open={isFullscreen}
        onClose={() => setIsFullscreen(false)}
        messages={messages}
        isLoading={isLoading}
        onSend={handleSend}
        ticker={ticker}
      />
    </>
  );
};

export default AIChartBot;

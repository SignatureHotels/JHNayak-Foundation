import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { CardLayout } from '../../../../components/card-layout';
import AIChartBotHeader from './AIChatBotHeader';
import { useAIChartBotStyles } from './AIChatBot.styles';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useProfile } from '../../../../api-hooks/auth/useAuth';
import { postChatSentiment, searchStockComments } from '../../../../api/chatroom-listening/chatroom-listening';
import { ChatMessage } from '../../mock-data/ai-chatbot';
import apiClient from '../../../../utils/api-client';
import AIChatBotContent from './AIChatBotContent';
import AIChatBotModal from './AIChatBotModal';

const AIChartBot = () => {
  const styles = useAIChartBotStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Fetch portfolio stocks to get stockId from ticker
  const { data: portfolioStocks } = usePortfolioStocksDetails(1);
  const { data: user } = useProfile();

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
      // Parallelize: Call AI Sentiment API AND Comment Search API (using user question)
      const sentimentPromise = postChatSentiment(apiClient, {
        question: message,
        stock_id: stockId,
        username: user?.email,
      });

      const commentsPromise = searchStockComments(apiClient, stockId, message, 20).catch(err => {
        console.error('Parallel comment fetch failed', err);
        return null;
      });

      const [sentimentResponse, commentsResponse] = await Promise.all([sentimentPromise, commentsPromise]);

      // Add AI response to chat
      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        text: sentimentResponse?.answer || 'Hi, Ask me related to stock',
        sender: 'ai',
        timestamp: new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }),
        // Attach pre-fetched comments if available
        relatedComments: commentsResponse?.results,
        csvDownloadLink: commentsResponse?.csv_download_url,
        causality_analysis: sentimentResponse?.causality_analysis
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          text: 'Sorry, I encountered an error. Please try again later.',
          sender: 'ai',
          timestamp: new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          }),
        },
      ]);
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
          stockId={stockId}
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

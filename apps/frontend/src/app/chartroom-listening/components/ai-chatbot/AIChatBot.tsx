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
import AIChatBotHistorySidebar from './AIChatBotHistorySidebar';
import { useChatroomAiChatInteractions } from '../../../../api-hooks/chatroom-listening/useChatroomAiChatInteractions';

const AIChartBot = () => {
  const styles = useAIChartBotStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | undefined>(undefined);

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

  const { data: chatHistory } = useChatroomAiChatInteractions(stockId);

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
    setActiveChatId(undefined); // New chat means we are not viewing historical record initially until saved

    try {
      // Call AI Sentiment API Only
      const sentimentResponse = await postChatSentiment(apiClient, {
        question: message,
        stock_id: stockId, // ensure stockId is number
        username: user?.email,
      });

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
        // relatedComments will be fetched on demand by AIChatBotMessage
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

  const handleHistorySelect = (interaction: any) => {
    setActiveChatId(String(interaction.chat_id));

    if (!chatHistory) return;

    // Convert ALL history items to a chronological chat session
    const allHistoryMessages: ChatMessage[] = chatHistory.map((item) => {
      const timestamp = item.message_time ? new Date(item.message_time).toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', hour12: true
      }) : '';

      // Handle User Message
      if (item.sender_type === 'user') {
        return {
          id: `hist-user-${item.chat_id}`,
          text: item.message_text,
          sender: 'user',
          timestamp: timestamp
        };
      }

      // Handle AI Message
      return {
        id: `hist-ai-${item.chat_id}`,
        text: item.message_text,
        sender: 'ai',
        timestamp: timestamp,
        causality_analysis: item.metadata?.causality_analysis,
        sources: item.metadata?.source_urls || item.metadata?.sources
      };
    });

    // chatHistory is typically DESC (Newest First). 
    // We want ASC (Oldest First) for the chat window.
    // If chatHistory is Newest -> Oldest, then referencing index 0 as newest is correct.
    // We reverse it to get Oldest -> Newest.
    const sortedMessages = [...allHistoryMessages].reverse();

    setMessages(sortedMessages);

    // Ideally scroll to the selected interaction after render, but standard scroll-to-bottom might trigger.
  };

  const handleNewChat = () => {
    setActiveChatId(undefined);
    setMessages([]);
  };

  return (
    <>
      <CardLayout variant="black" sx={styles.container}>
        <AIChatBotHistorySidebar
          history={chatHistory || []}
          onSelect={handleHistorySelect}
          currentId={activeChatId}
          onNewChat={handleNewChat}
        />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <AIChartBotHeader onFullscreenClick={() => setIsFullscreen(true)} />
          <AIChatBotContent
            messages={messages}
            isLoading={isLoading}
            onSend={handleSend}
            ticker={ticker}
            stockId={stockId}
          />
        </div>
      </CardLayout>

      <AIChatBotModal
        open={isFullscreen}
        onClose={() => setIsFullscreen(false)}
        messages={messages}
        isLoading={isLoading}
        onSend={handleSend}
        ticker={ticker}
        stockId={stockId}
        history={chatHistory}
        activeChatId={activeChatId}
        onHistorySelect={handleHistorySelect}
        onNewChat={handleNewChat}
      />
    </>
  );
};

export default AIChartBot;

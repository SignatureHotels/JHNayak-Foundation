import { useMemo } from 'react';
import { Box } from '@mui/material';
import { useSearchParams } from 'react-router';
import { CardLayout } from '../../../../components/card-layout';
import ActiveChartBoxHeader from './ActiveChartBoxHeader';
import ActiveChartBoxCard from './ActiveChartBoxCard';
import { useActiveChartBoxStyles } from './ActiveChartBox.styles';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useChatroomStocksNewsChat } from '../../../../api-hooks/chatroom-listening/useChatroomStocksNewsChat';
import { ChatroomStocksNewsChat } from '@ef-workspace/shared-utility';

const ActiveChartBox = () => {
  const styles = useActiveChartBoxStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';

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

  // Fetch chat messages from API
  const { data: chatMessages = [], isLoading } =
    useChatroomStocksNewsChat(stockId);

  // API returns messages ordered by message_time DESC (newest first), so use directly
  // No need to reverse - newest messages are already on top
  const sortedMessages = useMemo<ChatroomStocksNewsChat[]>(() => {
    return chatMessages;
  }, [chatMessages]);

  return (
    <CardLayout variant="black" sx={styles.container}>
      <ActiveChartBoxHeader totalComments={chatMessages.length} />

      <Box sx={styles.contentContainer}>
        {isLoading ? (
          <Box sx={styles.loadingContainer}>Loading messages...</Box>
        ) : sortedMessages.length === 0 ? (
          <Box sx={styles.emptyContainer}>No messages available</Box>
        ) : (
          sortedMessages.map((message, index) => (
            <ActiveChartBoxCard
              key={message.message_id}
              message={message}
              isLast={index === sortedMessages.length - 1}
            />
          ))
        )}
      </Box>
    </CardLayout>
  );
};

export default ActiveChartBox;

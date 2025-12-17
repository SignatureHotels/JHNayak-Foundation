import { lazy, Suspense } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import Header from './components/AnalyticsHeader';
import { useAnalyticsCopilotPageStyles } from './AnalyticsCopilotPage.styles';
import { useSearchParams } from 'react-router';
import { useMemo } from 'react';
import { usePortfolioStocksDetails } from '../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useResearchCopilotChat } from '../../api-hooks/research-copilot/useResearchCopilotChat';

// Lazy load main components
const ResearchSummary = lazy(
  () =>
    import('../research-copilot/components/research-summary/ResearchSummary')
);
const Copilot = lazy(
  () => import('../research-copilot/components/copilot/Copilot')
);

const AnalyticsCopilotPage = () => {
  const styles = useAnalyticsCopilotPageStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';

  // Fetch portfolio stocks to get stockId from ticker
  const { data: portfolioStocks } = usePortfolioStocksDetails(1); // Assuming 1 is default portfolio ID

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

  // Use the chat hook to get messages and handlers
  const { messages, sendMessage, isLoading } = useResearchCopilotChat(
    'stock',
    stockId
  );

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <Header />
          <Box sx={styles.container}>
            <Box sx={styles.content}>
              <Box sx={styles.leftContainer}>
                <Box sx={styles.componentWrapper}>
                  <Suspense fallback={<LoadingFallbackComponents />}>
                    <ResearchSummary stockId={stockId} />
                  </Suspense>
                </Box>
              </Box>
              <Box sx={styles.rightContainer}>
                <Box sx={styles.componentWrapper}>
                  <Suspense fallback={<LoadingFallbackComponents />}>
                    <Copilot
                      mode="stock"
                      stockId={stockId}
                      messages={messages}
                      sendMessage={sendMessage}
                      isLoading={isLoading}
                    />
                  </Suspense>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default AnalyticsCopilotPage;

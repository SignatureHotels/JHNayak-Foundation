import { lazy, Suspense, useState } from 'react';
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
const CopilotModal = lazy(
  () => import('../research-copilot/components/copilot/CopilotModal')
);

const AnalyticsCopilotPage = () => {
  const styles = useAnalyticsCopilotPageStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const { isCollapsed } = useMemo(() => ({ isCollapsed: false }), []); // Placeholder if needed or remove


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

  const [isCopilotModalOpen, setIsCopilotModalOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);

  const handleExpand = () => setIsCopilotModalOpen(true);
  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 10, 150));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 10, 70));

  // Print/Download Handler (Reused from ResearchCopilotPage)
  const handleDownloadReport = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write('<html><head><title>Research Report</title></head><body><div id="print-root"></div></body></html>');
      doc.close();

      const printRoot = doc.getElementById('print-root');
      if (printRoot) {
        import('react-dom/client').then(({ createRoot }) => {
          // Dynamically import ResearchReportPrint to avoid circular dependency issues if any
          import('../research-copilot/components/print/ResearchReportPrint').then(({ default: ResearchReportPrint }) => {
            const root = createRoot(printRoot);
            root.render(<ResearchReportPrint messages={messages} />);

            setTimeout(() => {
              iframe.contentWindow?.focus();
              iframe.contentWindow?.print();
              setTimeout(() => {
                document.body.removeChild(iframe);
              }, 2000);
            }, 500);
          });
        });
      }
    }
  };

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <Header />
          <Box sx={styles.container}>
            <Box sx={styles.content}>
              <Box sx={{ ...styles.leftContainer, fontSize: `${zoomLevel}%` }}>
                <Box sx={styles.componentWrapper}>
                  <Suspense fallback={<LoadingFallbackComponents />}>
                    <ResearchSummary
                      stockId={stockId}
                      onZoomIn={handleZoomIn}
                      onZoomOut={handleZoomOut}
                    />
                  </Suspense>
                </Box>
              </Box>
              <Box sx={{ ...styles.rightContainer, fontSize: `${zoomLevel}%` }}>
                <Box sx={styles.componentWrapper}>
                  <Suspense fallback={<LoadingFallbackComponents />}>
                    <Copilot
                      mode="stock"
                      stockId={stockId}
                      messages={messages}
                      sendMessage={sendMessage}
                      isLoading={isLoading}
                      onExpand={handleExpand}
                      onDownload={handleDownloadReport}
                      onZoomIn={handleZoomIn}
                      onZoomOut={handleZoomOut}
                    />
                  </Suspense>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </CommonContainer>

      {/* Copilot Modal */}
      <Suspense fallback={null}>
        <CopilotModal
          open={isCopilotModalOpen}
          onClose={() => setIsCopilotModalOpen(false)}
          messages={messages}
          sendMessage={sendMessage}
          isLoading={isLoading}
          onDownload={handleDownloadReport}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
        />
      </Suspense>
    </Box>
  );
};

export default AnalyticsCopilotPage;

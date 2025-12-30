import { lazy, Suspense, useState, useMemo } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import Header from './components/AnalyticsHeader';
import { useAnalyticsCopilotPageStyles } from './AnalyticsCopilotPage.styles';
import { useResearchCopilotChat } from '../../api-hooks/research-copilot/useResearchCopilotChat';
import { useStockFromTicker } from '../../hooks/useStockFromTicker';
import { useStocksInsightsAiSummary } from '../../api-hooks/insights/useStocksInsightsAiSummary';
import { useCompanyExecutiveSummary } from '../../api-hooks/research-copilot/useCompanyExecutiveSummary';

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
  // Use robust ticker-to-stockId resolution
  const { ticker, stockId, isLoading: isLoadingStock } = useStockFromTicker(1);

  // Use the chat hook to get messages and handlers
  const { messages, sendMessage, isLoading } = useResearchCopilotChat(
    'stock',
    stockId
  );

  // Fetch Executive Summary based on mode (Sync with ResearchCopilotPage)
  const { data: stockSummaryData } = useCompanyExecutiveSummary(stockId);

  // New structured stock summary
  const { data: stockInsightsAiSummary } = useStocksInsightsAiSummary(
    stockId,
    true
  );

  const executiveSummary = useMemo(() => {
    // In AnalyticsCopilot mode is always 'stock' based on the chat hook call above
    if (stockInsightsAiSummary?.summary_text) {
      try {
        return JSON.parse(stockInsightsAiSummary.summary_text);
      } catch (e) {
        console.error('Failed to parse stock-level AI summary', e);
      }
    }

    return stockSummaryData?.[0];
  }, [stockSummaryData, stockInsightsAiSummary]);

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
            root.render(<ResearchReportPrint messages={messages} executiveSummary={executiveSummary} stockId={stockId} mode="stock" />);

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

  if (isLoadingStock) {
    return <LoadingFallbackComponents />;
  }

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
                      mode="stock"
                      stockId={stockId}
                      executiveSummary={executiveSummary}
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
                      executiveSummary={executiveSummary}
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
          zoomLevel={zoomLevel}
          executiveSummary={executiveSummary}
          stockId={stockId}
          mode="stock"
        />
      </Suspense>
    </Box>
  );
};

export default AnalyticsCopilotPage;

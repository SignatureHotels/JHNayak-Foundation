import { lazy, Suspense, useState, useMemo } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import Header from './components/AnalyticsHeader';
import { useAnalyticsCopilotPageStyles } from './AnalyticsCopilotPage.styles';
import { useResearchCopilotChat } from '../../api-hooks/research-copilot/useResearchCopilotChat';
import { useResearchCopilotHistory } from '../../api-hooks/research-copilot/useResearchCopilotHistory';
import { useStockFromTicker } from '../../hooks/useStockFromTicker';
import { useStocksInsightsAiSummary } from '../../api-hooks/insights/useStocksInsightsAiSummary';
import { useCompanyExecutiveSummary } from '../../api-hooks/research-copilot/useCompanyExecutiveSummary';
import { usePortfolioAiAnalysis } from '../../api-hooks/portfolio/usePortfolioAiAnalysis';
import { useProfile } from '../../api-hooks/auth/useAuth';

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
  const { data: user } = useProfile();
  // Use robust ticker-to-stockId resolution
  const { ticker, providerTicker, stockId, stockData, isLoading: isLoadingStock } = useStockFromTicker(user?.user_id);
  const mode = ticker ? 'stock' : 'global';
  const effectiveStockId = mode === 'stock' ? stockId : undefined;



  // Fetch history for refetching after message sends
  const { refetch: refetchHistory } = useResearchCopilotHistory(mode, effectiveStockId, 500, 0);

  // Use the chat hook to get messages and handlers
  const { messages, sendMessage, isLoading, sessionId, loadConversation, startNewChat, refreshSession } = useResearchCopilotChat(
    mode,
    effectiveStockId,
    refetchHistory
  );

  // Fetch summaries based on mode
  const { data: stockSummaryData } = useCompanyExecutiveSummary(stockId);
  const { data: portfolioAiAnalysis } = usePortfolioAiAnalysis(1);

  // New structured stock summary
  const { data: stockInsightsAiSummary } = useStocksInsightsAiSummary(
    stockId,
    mode === 'stock'
  );

  const executiveSummary = useMemo(() => {
    if (mode === 'global' && portfolioAiAnalysis) {
      const summary = portfolioAiAnalysis.find(
        (a) => a.analysis_category === 'portfolio_executive_summary'
      );
      if (summary && summary.analysis_text) {
        try {
          return JSON.parse(summary.analysis_text);
        } catch (e) {
          console.error('Failed to parse global executive summary', e);
          return null;
        }
      }
      return null;
    }

    if (mode === 'stock') {
      if (stockInsightsAiSummary?.summary_text) {
        try {
          return JSON.parse(stockInsightsAiSummary.summary_text);
        } catch (e) {
          console.error('Failed to parse stock-level AI summary', e);
        }
      }
      return stockSummaryData?.[0];
    }

    return null;
  }, [mode, stockSummaryData, portfolioAiAnalysis, stockInsightsAiSummary]);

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
      <CommonContainer hFull>
        <Box sx={styles.contentContainer}>
          <Header stockDetails={stockData as any} />
          <Box sx={styles.container}>
            <Box sx={styles.content}>
              <Box sx={{ ...styles.leftContainer, fontSize: `${zoomLevel}%` }}>
                <Box sx={styles.componentWrapper}>
                  <Suspense fallback={<LoadingFallbackComponents />}>
                    <ResearchSummary
                      mode={mode}
                      stockId={stockId}
                      executiveSummary={executiveSummary}
                      onZoomIn={handleZoomIn}
                      onZoomOut={handleZoomOut}
                      messages={messages}
                      onDownload={handleDownloadReport}
                    />
                  </Suspense>
                </Box>
              </Box>
              <Box sx={{ ...styles.rightContainer, fontSize: `${zoomLevel}%` }}>
                <Box sx={styles.componentWrapper}>
                  <Suspense fallback={<LoadingFallbackComponents />}>
                    <Copilot
                      mode={mode}
                      stockId={stockId}
                      messages={messages}
                      sendMessage={sendMessage}
                      isLoading={isLoading}
                      onExpand={handleExpand}
                      executiveSummary={executiveSummary}
                      onZoomIn={handleZoomIn}
                      onZoomOut={handleZoomOut}
                      sessionId={sessionId}
                      onLoadConversation={loadConversation}
                      onNewChat={startNewChat}
                      refetchHistory={refetchHistory}
                      refreshSession={refreshSession}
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
          mode={mode}
          sessionId={sessionId}
          onLoadConversation={loadConversation}
          onNewChat={startNewChat}
          refetchHistory={refetchHistory}
          refreshSession={refreshSession}
        />
      </Suspense>
    </Box>
  );
};

export default AnalyticsCopilotPage;

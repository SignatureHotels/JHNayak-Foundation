import { lazy, Suspense, useState, useMemo } from 'react';
import CommonContainer from '../../components/common-container/CommonContainer';
import { Box } from '@mui/material';
import { LoadingFallbackComponents } from '../../components';
import { useResearchCopilotPageStyles, LayoutMode } from './ResearchCopilotPage.styles';
import { useResearchCopilotChat } from '../../api-hooks/research-copilot/useResearchCopilotChat';
import { useResearchCopilotHistory } from '../../api-hooks/research-copilot/useResearchCopilotHistory';
import { useCompanyExecutiveSummary } from '../../api-hooks/research-copilot/useCompanyExecutiveSummary';
import { usePortfolioAiAnalysis } from '../../api-hooks/portfolio/usePortfolioAiAnalysis';
import { useStocksInsightsAiSummary } from '../../api-hooks/insights/useStocksInsightsAiSummary';
import { useStockFromTicker } from '../../hooks/useStockFromTicker';
import { useProfile } from '../../api-hooks/auth/useAuth';
import { useUserPortfolios } from '../../api-hooks/portfolio/useUserPortfolios';
import { useEffect } from 'react';

// Lazy load main components
const ResearchSummary = lazy(
  () => import('./components/research-summary/ResearchSummary')
);
const Copilot = lazy(() => import('./components/copilot/Copilot'));
const ResearchReportPrint = lazy(() => import('./components/print/ResearchReportPrint'));
const CopilotModal = lazy(() => import('./components/copilot/CopilotModal'));

const ResearchCopilotPage = () => {
  const styles = useResearchCopilotPageStyles();
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('split');
  const [isCopilotModalOpen, setIsCopilotModalOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const { data: user } = useProfile();
  const { data: portfolios, isLoading: isLoadingPortfolios } = useUserPortfolios(user?.user_id || 0);
  const [activePortfolioId, setActivePortfolioId] = useState<number | undefined>(undefined);

  // Set initial portfolio once loaded
  useEffect(() => {
    if (portfolios && portfolios.length > 0 && !activePortfolioId) {
      setActivePortfolioId(portfolios[0].portfolio_id);
    }
  }, [portfolios, activePortfolioId]);

  const { ticker, stockId, isLoading: isLoadingStock } = useStockFromTicker(1);
  const mode = ticker ? 'stock' : 'global';
  const effectiveStockId = mode === 'stock' ? stockId : undefined;



  // Fetch history for refetching after message sends
  const { refetch: refetchHistory } = useResearchCopilotHistory(mode, effectiveStockId, 500, 0);

  // Lifted Chat State (for Report Generation)
  const { messages, sendMessage, isLoading, sessionId, loadConversation, startNewChat, refreshSession } = useResearchCopilotChat(
    mode,
    effectiveStockId,
    refetchHistory
  );

  // Fetch Executive Summary based on mode
  const { data: stockSummaryData } = useCompanyExecutiveSummary(stockId);
  const { data: portfolioAiAnalysis } = usePortfolioAiAnalysis(activePortfolioId || 0);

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

  const handleExpand = (panel: 'summary' | 'copilot') => {
    if (panel === 'summary') {
      setLayoutMode(layoutMode === 'summary-expanded' ? 'split' : 'summary-expanded');
    } else {
      // Instead of expanding right panel, open modal
      setIsCopilotModalOpen(true);
    }
  };

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 10, 150));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 10, 70));

  // Print/Download Handler
  const handleDownloadReport = () => {
    // 1. Create a hidden iframe
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    // 2. Render the Print Component into the iframe
    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(`<html><head><title>Research Report</title></head><body><div id="print-root"></div></body></html>`);
      doc.close();

      const printRoot = doc.getElementById('print-root');
      if (printRoot) {
        import('react-dom/client').then(({ createRoot }) => {
          const root = createRoot(printRoot);
          // Render with current messages and real executive summary
          root.render(<ResearchReportPrint messages={messages} executiveSummary={executiveSummary} stockId={stockId} mode={mode} />);

          // 3. Wait slightly for render, then print
          setTimeout(() => {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();

            // 4. Cleanup after print dialog closes (or 1s delay)
            setTimeout(() => {
              document.body.removeChild(iframe);
            }, 2000);
          }, 500);
        });
      }
    }
  };

  if (isLoadingStock) {
    return <LoadingFallbackComponents />;
  }

  return (
    <CommonContainer paddingBottom={2} hFull>
      <Box sx={styles.container}>
        <Box sx={styles.content}>
          <Box sx={{ ...styles.leftContainer(layoutMode), fontSize: `${zoomLevel}%` }}>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <ResearchSummary
                mode={mode}
                stockId={stockId}
                executiveSummary={executiveSummary}
                onExpand={() => handleExpand('summary')}
                isExpanded={layoutMode === 'summary-expanded'}
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
                messages={messages}
                onDownload={handleDownloadReport}
                portfolios={portfolios}
                activePortfolioId={activePortfolioId}
                onPortfolioChange={setActivePortfolioId}
              />
            </Suspense>
          </Box>
          <Box sx={{ ...styles.rightContainer(layoutMode), fontSize: `${zoomLevel}%` }}>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <Copilot
                mode={mode}
                stockId={effectiveStockId}
                messages={messages}
                sendMessage={sendMessage}
                isLoading={isLoading}
                onExpand={() => handleExpand('copilot')}
                isExpanded={false} // Initially not expanded in on-page view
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
          stockId={effectiveStockId}
          mode={mode}
          sessionId={sessionId}
          onLoadConversation={loadConversation}
          onNewChat={startNewChat}
          refetchHistory={refetchHistory}
          refreshSession={refreshSession}
        />
      </Suspense>
    </CommonContainer>
  );
};
export default ResearchCopilotPage;

import { lazy, Suspense, useState, useMemo } from 'react';
import CommonContainer from '../../components/common-container/CommonContainer';
import { Box } from '@mui/material';
import { LoadingFallbackComponents } from '../../components';
import { useResearchCopilotPageStyles, LayoutMode } from './ResearchCopilotPage.styles';
import { useResearchCopilotChat } from '../../api-hooks/research-copilot/useResearchCopilotChat';
import { usePortfolioStocksDetails } from '../../api-hooks/portfolio/usePortfolioStocksDetails';
import { useCompanyExecutiveSummary } from '../../api-hooks/research-copilot/useCompanyExecutiveSummary';
import { useSearchParams } from 'react-router';

// Lazy load main components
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
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';

  // Fetch portfolio stocks to get stockId from ticker
  const { data: portfolioStocks } = usePortfolioStocksDetails(1);

  // Find stockId from ticker, default to 1 for testing
  const stockId = useMemo<number>(() => {
    if (!ticker || !portfolioStocks || portfolioStocks.length === 0) {
      return 1;
    }
    const stock = portfolioStocks.find(
      (s) => s.ticker?.toLowerCase() === ticker.toLowerCase()
    );
    return stock?.stock_id ?? 1;
  }, [ticker, portfolioStocks]);

  // Lifted Chat State (for Report Generation)
  const { messages, sendMessage, isLoading } = useResearchCopilotChat('global', stockId);

  // Fetch Executive Summary here to pass to Print and Email
  const { data: summaryData } = useCompanyExecutiveSummary(stockId);
  const executiveSummary = summaryData?.[0];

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
      doc.write('<html><head><title>Research Report</title></head><body><div id="print-root"></div></body></html>');
      doc.close();

      const printRoot = doc.getElementById('print-root');
      if (printRoot) {
        import('react-dom/client').then(({ createRoot }) => {
          const root = createRoot(printRoot);
          // Render with current messages and real executive summary
          root.render(<ResearchReportPrint messages={messages} executiveSummary={executiveSummary} />);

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

  return (
    <CommonContainer paddingBottom={5}>
      <Box sx={styles.container}>
        <Box sx={styles.content}>
          <Box sx={{ ...styles.leftContainer(layoutMode), fontSize: `${zoomLevel}%` }}>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <ResearchSummary
                stockId={stockId}
                onExpand={() => handleExpand('summary')}
                isExpanded={layoutMode === 'summary-expanded'}
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
              />
            </Suspense>
          </Box>
          <Box sx={{ ...styles.rightContainer(layoutMode), fontSize: `${zoomLevel}%` }}>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <Copilot
                mode="global"
                messages={messages}
                sendMessage={sendMessage}
                isLoading={isLoading}
                onExpand={() => handleExpand('copilot')}
                isExpanded={false} // Initially not expanded in on-page view
                onDownload={handleDownloadReport}
                executiveSummary={executiveSummary}
                onZoomIn={handleZoomIn}
                onZoomOut={handleZoomOut}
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
        />
      </Suspense>
    </CommonContainer>
  );
};
export default ResearchCopilotPage;

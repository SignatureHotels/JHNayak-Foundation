import { useState, lazy, Suspense, useEffect, useMemo } from 'react';
import { Box } from '@mui/material';
import { useSearchParams } from 'react-router';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { TranscriptHeader } from './components/transcripts-header';
import { QuarterlyReport } from './utils/types';
import { useTransriptsPageStyles } from './TransriptsPage.styles';
import { useTranscripts } from '../../api-hooks/transcripts/useTranscripts';
import { useStocksDetails } from '../../api-hooks/insights/useStocksDetails';
import { CompanyTranscript } from '@ef-workspace/shared-utility';

// Lazy load components
const MicroPort = lazy(() => import('./components/microport/MicroPort'));
const Summary = lazy(() => import('./components/summary/Summary'));

const TransriptsPage = () => {
  const styles = useTransriptsPageStyles();
  const [searchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';

  const { data: stockDetails } = useStocksDetails(ticker);
  const { data: transcriptsData, isLoading: isTranscriptsLoading } = useTranscripts(ticker, true, stockDetails?.stock_id);

  const [selectedReport, setSelectedReport] = useState<QuarterlyReport | null>(null);

  // Reset selection when ticker changes
  useEffect(() => {
    setSelectedReport(null);
  }, [ticker]);

  const reports: QuarterlyReport[] = useMemo(() => {
    if (!transcriptsData || transcriptsData.length === 0 || !ticker) return [];

    // Filter by ticker to be absolutely sure we don't show stale data
    const filteredData = transcriptsData.filter(t => t.ticker === ticker);
    if (filteredData.length === 0) return [];

    return filteredData.map((t: CompanyTranscript) => ({
      id: t.transcript_id?.toString() || '',
      year: t.fiscal_year || 0,
      quarter: t.quarter as any,
      title: t.title || '',
      date: t.call_date ? new Date(t.call_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '',
      duration: t.duration ? t.duration.substring(3, 8) : '00:00',
      audio_url: t.audio_url,
      company_name: t.company_name,
      ticker: t.ticker,
      currency_code: t.currency_code,
      stock_price: stockDetails?.last_price_local_curr?.toString() || '',
      transcript_type: t.transcript_type,
      stock_id: t.stock_id,
    }));
  }, [transcriptsData, stockDetails, ticker]);

  useEffect(() => {
    if (reports.length > 0 && !selectedReport) {
      setSelectedReport(reports[0]);
    }
  }, [reports, selectedReport]);

  const handleReportSelect = (report: QuarterlyReport) => {
    setSelectedReport(report);
  };

  if (isTranscriptsLoading && !reports.length) {
    return <LoadingFallbackComponents />;
  }

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <Box sx={{ position: 'relative', zIndex: 100 }}>
            <TranscriptHeader />
          </Box>
          <Box sx={styles.mainContent}>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <MicroPort
                selectedReport={selectedReport}
                onReportSelect={handleReportSelect}
                reports={reports}
              />
            </Suspense>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <Summary selectedReport={selectedReport} />
            </Suspense>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default TransriptsPage;

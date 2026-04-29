import { useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { useSearchParams } from 'react-router';
// import reportSummaryImage from '../../../../assets/reportsummary.png'; // Removing static image
import { useReportSummaryStyles } from './ReportSummary.styles';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useCompanyReports, useReportPdfUrl } from '../../../../api-hooks/reports/useCompanyReports';
import { LoadingFallbackComponents } from '../../../../components';

const ReportSummary = () => {
  const styles = useReportSummaryStyles();
  const [searchParams] = useSearchParams();
  const reportId = searchParams.get('reportId');
  const { ticker, providerTicker, stockData: stockDetails } = useStockFromTicker();
  const effectiveTicker = providerTicker || ticker;

  // Get report details to find the file_url
  const { data: reports, isLoading: isReportsLoading } = useCompanyReports(effectiveTicker, undefined, undefined, !!effectiveTicker);

  const selectedReport = useMemo(() => {
    return reports?.find(r => String(r.report_id) === reportId);
  }, [reports, reportId]);

  // Fetch signed PDF URL
  const { data: pdfData, isLoading: isPdfLoading, isError: isPdfError, error: pdfFetchError } = useReportPdfUrl(selectedReport?.file_url || '', !!selectedReport?.file_url);

  if (!reportId) {
    return (
      <Box sx={styles.container}>
        <Box sx={{ ...styles.content, justifyContent: 'center' }}>
          <Typography color="textSecondary">
            {reports && reports.length === 0
              ? `Generate report for ${stockDetails?.canonical_ticker || ticker} by clicking generate button`
              : 'Select a report to view details'
            }
          </Typography>
        </Box>
      </Box>
    );
  }

  if (isReportsLoading || isPdfLoading) {
    return (
      <Box sx={styles.container}>
        <LoadingFallbackComponents />
      </Box>
    );
  }

  return (
    <Box sx={styles.container}>
      <Box sx={styles.content}>
        {pdfData?.pdf_url ? (
          <Box
            component="iframe"
            src={pdfData.pdf_url}
            sx={{
              width: '100%',
              height: '100%',
              border: 'none',
              backgroundColor: 'white',
            }}
            title={selectedReport?.report_title || 'Report Viewer'}
          />
        ) : (
          <Box sx={{ textAlign: 'center', p: 4 }}>
            <Typography color="error" gutterBottom>Failed to load PDF</Typography>
            {isPdfError && (
              <Typography variant="caption" color="error">
                {String(pdfFetchError)}
              </Typography>
            )}
            <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
              Please check your internet connection or verify the S3 file path.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ReportSummary;

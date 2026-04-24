import { useState, useEffect } from 'react';
import { Box, Typography, ClickAwayListener, Button, CircularProgress } from '@mui/material';
import { useSearchParams } from 'react-router';
import { SearchField } from '../../../../components/search-field';
import CardLayout from '../../../../components/card-layout/CardLayout';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COMPONENT_COLORS,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useReportHeaderStyles } from './ReportHeader.styles';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import GlobalSearchOverlay from '../../../../components/global-search-overlay/GlobalSearchOverlay';
import { useGenerateReport, useReportJobStatus } from '../../../../api-hooks/reports/useGenerateReport';
import { useQueryClient } from '@tanstack/react-query';
import { REPORTS_QUERY_KEYS } from '../../../../api/reports';

const ReportHeader = () => {
  const styles = useReportHeaderStyles();
  const [searchValue, setSearchValue] = useState('');
  const { ticker, providerTicker, stockData: stockDetails } = useStockFromTicker();
  const effectiveTicker = providerTicker || ticker || '';
  const [isSearchOverlayOpen, setIsSearchOverlayOpen] = useState(false);
  const queryClient = useQueryClient();

  const [jobId, setJobId] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);

  const { mutate: triggerGenerate, isPending: isGenerating } = useGenerateReport();
  const { data: jobStatus, isError: isJobError } = useReportJobStatus(jobId || '', isPolling);

  const handleSearch = () => {
    // Handle search logic
  };

  const handleGenerateReport = () => {
    if (!stockDetails?.stock_id) return;

    triggerGenerate(
      { stockId: stockDetails.stock_id, forceRefresh: false },
      {
        onSuccess: (data) => {
          if (data.status === 'complete' || data.status === 'completed') {
            // If the Lambda returned synchronously with completion
            queryClient.invalidateQueries({ queryKey: REPORTS_QUERY_KEYS.REPORTS(effectiveTicker) });
          } else if (data.job_id) {
            // Fallback for background jobs
            setJobId(data.job_id);
            setIsPolling(true);
          }
        },
      }
    );
  };

  // Monitor job status to stop polling and refresh data
  useEffect(() => {
    if (jobStatus?.status === 'complete' || jobStatus?.status === 'completed' || jobStatus?.status === 'failed' || isJobError) {
      setIsPolling(false);
      if (jobStatus?.status === 'complete' || jobStatus?.status === 'completed') {
        // Invalidate the reports query to fetch the new list without a full page reload
        queryClient.invalidateQueries({ queryKey: REPORTS_QUERY_KEYS.REPORTS(effectiveTicker) });
      }
    }
  }, [jobStatus, isJobError, effectiveTicker, jobId, queryClient]);

  const isProcessing = isGenerating || (isPolling && (jobStatus?.status === 'pending' || jobStatus?.status === 'processing'));

  return (
    <CardLayout variant="black" marginBottom={3} sx={styles.container}>
      <Box sx={styles.headerContent}>
        <Box sx={styles.leftWrapper}>
          <Typography sx={styles.title}>{COMPONENT_LABELS.REPORTS}</Typography>
        </Box>

        <Box sx={styles.centerWrapper}>
          {stockDetails?.company_name && (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography sx={styles.title}>
                {stockDetails.canonical_ticker || stockDetails.ticker ? `${stockDetails.canonical_ticker || stockDetails.ticker} - ` : ''}{stockDetails.company_name}
              </Typography>
              <Button
                variant="contained"
                onClick={handleGenerateReport}
                disabled={isProcessing}
                sx={styles.generateButton}
                startIcon={isProcessing ? <CircularProgress size={16} color="inherit" /> : null}
              >
                {isProcessing ? 'Generating...' : 'Generate Report'}
              </Button>
            </Box>
          )}
        </Box>

        <Box sx={styles.rightWrapper}>
          <ClickAwayListener onClickAway={() => setIsSearchOverlayOpen(false)}>
            <Box sx={styles.rightSection}>
              <Box onClick={() => setIsSearchOverlayOpen(true)} sx={{ cursor: 'pointer', width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
                <Box sx={styles.searchFieldWrapper}>
                  <SearchField
                    placeholder={COMPONENT_LABELS.SEARCH_STOCK}
                    value={searchValue}
                    onChange={setSearchValue}
                    onRightIconClick={handleSearch}
                    leftIcon={COMPONENT_ICONS.MAGNIFY}
                    rightIcon={COMPONENT_ICONS.ARROW_RIGHT}
                    leftIconColor={themeColors.white}
                    rightIconColor={COMPONENT_COLORS.ICON_PRIMARY}
                  />
                </Box>
              </Box>
              {isSearchOverlayOpen && (
                <GlobalSearchOverlay searchQuery={searchValue} onClose={() => setIsSearchOverlayOpen(false)} />
              )}
            </Box>
          </ClickAwayListener>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default ReportHeader;

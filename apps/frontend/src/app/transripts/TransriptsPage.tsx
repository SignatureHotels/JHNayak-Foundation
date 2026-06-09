import { useState, lazy, Suspense, useEffect, useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { TranscriptHeader } from './components/transcripts-header';
import { DocumentViewMode, QuarterlyReport, QuarterlyReportGroup } from './utils/types';
import { useTransriptsPageStyles } from './TransriptsPage.styles';
import { useStockFromTicker } from '../../hooks/useStockFromTicker';
import { useTranscripts } from '../../api-hooks/transcripts/useTranscripts';
import { useFilteredTranscriptGroups } from '../../api-hooks/transcripts/useFilteredTranscriptGroups';
import { transcriptsQueries } from '../../api/transcripts';
import { useApiClient } from '../../providers/ApiClientProvider';
import { CompanyTranscript } from '@ef-workspace/shared-utility';

// Lazy load components
const MicroPort = lazy(() => import('./components/microport/MicroPort'));
const Summary = lazy(() => import('./components/summary/Summary'));

const TransriptsPage = () => {
  const styles = useTransriptsPageStyles();
  // Use central stock resolution
  const { ticker, providerTicker, stockId, stockData: stockDetails, isLoading: isStockLoading } = useStockFromTicker();
  const effectiveTicker = providerTicker || ticker;

  const { data: transcriptsData, isLoading: isTranscriptsLoading } =
    useTranscripts(effectiveTicker || '', true, stockId);

  const [selectedGroup, setSelectedGroup] =
    useState<QuarterlyReportGroup | null>(null);
  const [documentViewMode, setDocumentViewMode] =
    useState<DocumentViewMode>('summary');

  // Reset selection when ticker changes
  useEffect(() => {
    setSelectedGroup(null);
    setDocumentViewMode('summary');
  }, [effectiveTicker]);

  const groups: QuarterlyReportGroup[] = useMemo(() => {
    if (!transcriptsData || transcriptsData.length === 0 || !effectiveTicker) return [];

    // Filter by ticker to be absolutely sure we don't show stale data
    const filteredData = transcriptsData.filter((t) => t.ticker === effectiveTicker);
    if (filteredData.length === 0) return [];

    const groupedMap: { [key: string]: QuarterlyReportGroup } = {};

    filteredData.forEach((t: CompanyTranscript) => {
      const report: QuarterlyReport = {
        id: t.transcript_id?.toString() || '',
        year: t.fiscal_year || 0,
        quarter: t.quarter as 'Q1' | 'Q2' | 'Q3' | 'Q4',
        title: t.title || '',
        date: t.call_date
          ? new Date(t.call_date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
          : '',
        duration: t.duration ? t.duration.substring(3, 8) : '00:00',
        audio_url: t.audio_url,
        company_name: t.company_name,
        ticker: t.ticker,
        currency_code: t.currency_code,
        stock_price: stockDetails?.last_price_local_curr?.toString() || '',
        transcript_type: t.transcript_type,
        stock_id: t.stock_id,
        document_url: t.document_url,
      };

      const isDocumentType = t.transcript_type?.toUpperCase() === 'DOCUMENT';
      const groupKey = isDocumentType
        ? `DOC-${t.transcript_id}`
        : `${t.fiscal_year}-${t.quarter}`;

      if (!groupedMap[groupKey]) {
        groupedMap[groupKey] = {
          id: groupKey,
          year: t.fiscal_year || 0,
          quarter: t.quarter as 'Q1' | 'Q2' | 'Q3' | 'Q4',
          date: report.date,
          reports: [],
          company_name: t.company_name,
          ticker: t.ticker,
          stock_price: stockDetails?.last_price_local_curr?.toString() || '',
          currency_code: t.currency_code,
          stock_id: t.stock_id,
        };
      }

      groupedMap[groupKey].reports.push(report);
    });

    return Object.values(groupedMap).sort((a, b) => {
      // Sort by year desc
      if (b.year !== a.year) return b.year - a.year;
      // Then by quarter desc (assuming Q4 > Q3 > Q2 > Q1)
      return b.quarter.localeCompare(a.quarter);
    });
  }, [transcriptsData, stockDetails, effectiveTicker]);

  const apiClient = useApiClient();
  const documentExistsQueries = useQueries({
    queries: groups.map((group) => {
      const path = group.reports[0]?.document_url?.trim() || '';
      const queryConfig = transcriptsQueries.documentExists(path);
      const queryKey = path
        ? queryConfig.queryKey
        : ['transcripts', 'document-exists', group.id] as const;
      return {
        queryKey,
        queryFn: () => queryConfig.queryFn(apiClient),
        enabled: !!path && group.reports[0]?.transcript_type?.toUpperCase() === 'DOCUMENT',
        staleTime: 1000 * 60 * 5,
        retry: false,
      };
    }),
  });

  const validGroups = useMemo(() => {
    return groups.filter((group, index) => {
      const report = group.reports[0];
      const isDocumentType = report?.transcript_type?.toUpperCase() === 'DOCUMENT';
      if (!isDocumentType) return true;

      const path = report?.document_url?.trim();
      if (!path) return false;

      const query = documentExistsQueries[index];
      if (!query) return true;
      if (query.isLoading || query.isFetching) return true;
      return query.data?.exists !== false;
    });
  }, [groups, documentExistsQueries]);

  const { visibleGroups } = useFilteredTranscriptGroups(validGroups);

  const activeGroup = useMemo(() => {
    if (!visibleGroups.length) {
      return null;
    }
    if (selectedGroup && visibleGroups.some((g) => g.id === selectedGroup.id)) {
      return selectedGroup;
    }
    return visibleGroups[0];
  }, [selectedGroup, visibleGroups]);

  useEffect(() => {
    if (visibleGroups.length === 0) {
      setSelectedGroup(null);
      return;
    }
    if (!selectedGroup || !visibleGroups.some((g) => g.id === selectedGroup.id)) {
      setSelectedGroup(visibleGroups[0]);
    }
  }, [visibleGroups, selectedGroup]);

  const isDocumentGroup = (group: QuarterlyReportGroup) =>
    group.reports.length === 1 && group.reports[0].transcript_type?.toUpperCase() === 'DOCUMENT';

  const handleGroupSelect = (group: QuarterlyReportGroup) => {
    setSelectedGroup(group);
    if (isDocumentGroup(group)) {
      setDocumentViewMode('summary');
    }
  };

  const handleDocumentSummarySelect = (group: QuarterlyReportGroup) => {
    setSelectedGroup(group);
    setDocumentViewMode('summary');
  };

  const handleDocumentPdfSelect = (group: QuarterlyReportGroup) => {
    setSelectedGroup(group);
    setDocumentViewMode('pdf');
  };

  if ((isTranscriptsLoading || isStockLoading) && !groups.length) {
    return <LoadingFallbackComponents />;
  }

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <Box sx={{ position: 'relative', zIndex: 100 }}>
            <TranscriptHeader stockDetails={stockDetails as any} />
          </Box>
          <Box sx={styles.mainContent}>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <MicroPort
                selectedGroup={activeGroup}
                onGroupSelect={handleGroupSelect}
                onDocumentSummarySelect={handleDocumentSummarySelect}
                onDocumentPdfSelect={handleDocumentPdfSelect}
                documentViewMode={documentViewMode}
                groups={visibleGroups}
                ticker={ticker || ''}
                companyName={stockDetails?.company_name || ''}
              />
            </Suspense>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <Summary
                selectedGroup={activeGroup}
                hasGroups={visibleGroups.length > 0}
                documentViewMode={documentViewMode}
                onDocumentSummaryFallbackToPdf={() => setDocumentViewMode('pdf')}
              />
            </Suspense>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default TransriptsPage;

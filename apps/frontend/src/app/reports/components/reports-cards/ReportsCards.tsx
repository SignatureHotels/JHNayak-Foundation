import { Box } from '@mui/material';
import { useSearchParams } from 'react-router';
// import { reportsData } from '../../mock-data/reports-data'; // Removing static data dependency
import { CompanyCard, ReportCategoryCard } from './';
import { useReportsCardsStyles } from './ReportsCards.styles';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useCompanyReports } from '../../../../api-hooks/reports/useCompanyReports';
import { COMPONENT_LABELS, COMPONENT_COLORS } from '../../utils/constants';
import { useMemo, useEffect, useState, useRef } from 'react';

const ReportsCards = () => {
  const styles = useReportsCardsStyles();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedReportId = searchParams.get('reportId');
  // Use central stock resolution
  const { ticker, providerTicker, stockData: stockDetails } = useStockFromTicker();
  const effectiveTicker = providerTicker || ticker;
  const { data: reports } = useCompanyReports(effectiveTicker || '');

  // State to track expanded categories - closed by default
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Auto-select latest Weekly report if none selected as default
  // OR if the selected report is no longer in the list (deleted)
  // Track the ID of the latest report to detect when a new one is added
  const latestReportRef = useRef<string | null>(null);

  // Effect to handle auto-selection:
  // 1. Initial load with no selection: Select latest.
  // 2. Report deleted (selected ID missing): Select new latest.
  // 3. New report generated (latest ID changed): Select new latest.
  useEffect(() => {
    if (!reports || reports.length === 0) {
      if (selectedReportId) {
        // Clear selection if no reports left
        const newParams = new URLSearchParams(searchParams);
        newParams.delete('reportId');
        setSearchParams(newParams, { replace: true });
      }
      return;
    }

    // Determine the current latest report (globally or per preference, usually Weekly implies global latest)
    const latestReport = [...reports].sort((a, b) =>
      new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    )[0];

    const currentLatestId = latestReport ? String(latestReport.report_id) : null;
    const selectedExists = selectedReportId && reports.some(r => String(r.report_id) === selectedReportId);

    // Case A: New report detected (e.g. after generation)
    let shouldSelectLatest = false;

    // 1. No selection currently
    if (!selectedReportId) {
      shouldSelectLatest = true;
    }
    // 2. Selected report was deleted
    else if (!selectedExists) {
      shouldSelectLatest = true;
    }
    // 3. A NEW report arrived (Generation success), but only if we have a previous reference
    // (This avoids overriding user selection on initial load if deep linked, assuming initial load sets currentLatestId immediately)
    else if (currentLatestId && latestReportRef.current && currentLatestId !== latestReportRef.current) {
      shouldSelectLatest = true;
    }

    // Update ref
    latestReportRef.current = currentLatestId;

    if (shouldSelectLatest && latestReport) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set('reportId', String(latestReport.report_id));
      setSearchParams(newParams, { replace: true });
    }
  }, [reports, selectedReportId, searchParams, setSearchParams]);

  const categories = useMemo(() => {
    if (!reports) return [];

    const reportCategories = [
      {
        id: 'Weekly',
        label: COMPONENT_LABELS.WEEKLY,
        iconInitials: 'W',
        iconColor: COMPONENT_COLORS.ICON_PURPLE,
      },
      {
        id: 'Monthly',
        label: COMPONENT_LABELS.MONTHLY,
        iconInitials: 'M',
        iconColor: COMPONENT_COLORS.ICON_PINK,
      },
      {
        id: 'Quarterly',
        label: COMPONENT_LABELS.QUARTERLY,
        iconInitials: 'Q',
        iconColor: COMPONENT_COLORS.ICON_ORANGE,
      },
    ];

    return reportCategories.map(cat => {
      // Get sub-items for this category
      const subItems = reports
        .filter(r => r.report_type === cat.id)
        .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
        .map((r, idx) => {
          const date = new Date(r.created_at || '');
          let label = r.report_title || '';

          if (cat.id === 'Weekly') {
            const startDate = new Date(date);
            const day = date.getDay();
            const diff = (day + 6) % 7; // Number of days since most recent Monday
            startDate.setDate(date.getDate() - diff);
            const dateOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
            const timeOptions: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit', hour12: true };

            const dateRange = `${startDate.toLocaleDateString('en-US', dateOptions)} - ${date.toLocaleDateString('en-US', dateOptions)}`;
            const timeString = date.toLocaleTimeString('en-US', timeOptions);

            label = `${dateRange}, ${timeString}`;
          } else if (cat.id === 'Monthly') {
            label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
          } else if (cat.id === 'Quarterly') {
            const quarter = Math.floor(date.getMonth() / 3) + 1;
            label = `Q${quarter} ${date.getFullYear()}`;
          } else if (!label) {
            label = `Report ${date.toLocaleDateString()}`;
          }

          return {
            id: String(r.report_id),
            label,
            date: r.created_at,
          };
        });

      // No limit on reports as per requirement
      const limitedSubItems = subItems;

      return {
        ...cat,
        isActive: reports.some(r => r.report_type === cat.id && String(r.report_id) === selectedReportId),
        isExpanded: expandedCategories.has(cat.id),
        subItems: limitedSubItems,
      };
    });
  }, [reports, selectedReportId, expandedCategories]);

  const handleToggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  const handleSubItemClick = (reportId: string) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('reportId', reportId);
    setSearchParams(newParams);
  };

  const getCompanyData = () => {
    return {
      name: stockDetails?.company_name || 'Loading...',
      stockPrice:
        stockDetails?.local_currency && stockDetails?.last_price_local_curr
          ? `${stockDetails.local_currency} ${Number(stockDetails.last_price_local_curr).toFixed(2)}`
          : '',
    };
  };

  return (
    <Box sx={styles.container}>
      <CompanyCard company={getCompanyData()} />
      {categories.map((category) => (
        <ReportCategoryCard
          key={category.id}
          category={category}
          onToggle={() => handleToggleCategory(category.id)}
          onSubItemClick={handleSubItemClick}
          selectedReportId={selectedReportId || undefined}
        />
      ))}
    </Box>
  );
};
export default ReportsCards;

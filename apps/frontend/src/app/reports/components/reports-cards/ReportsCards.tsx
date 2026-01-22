import { Box } from '@mui/material';
import { useSearchParams } from 'react-router';
// import { reportsData } from '../../mock-data/reports-data'; // Removing static data dependency
import { CompanyCard, ReportCategoryCard } from './';
import { useReportsCardsStyles } from './ReportsCards.styles';
import { useStocksDetails } from '../../../../api-hooks/insights/useStocksDetails';
import { useCompanyReports } from '../../../../api-hooks/reports/useCompanyReports';
import { COMPONENT_LABELS, COMPONENT_COLORS } from '../../utils/constants';
import { useMemo, useEffect, useState } from 'react';

const ReportsCards = () => {
  const styles = useReportsCardsStyles();
  const [searchParams, setSearchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const selectedReportId = searchParams.get('reportId');

  const { data: stockDetails } = useStocksDetails(ticker);
  const { data: reports } = useCompanyReports(ticker);

  // State to track expanded categories - closed by default
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Auto-select latest Weekly report if none selected as default
  useEffect(() => {
    if (reports && reports.length > 0 && !selectedReportId) {
      const weeklyReports = reports.filter(r => r.report_type === 'Weekly');
      const latestWeekly = weeklyReports.length > 0
        ? [...weeklyReports].sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())[0]
        : null;

      const latestReport = latestWeekly || [...reports].sort((a, b) =>
        new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
      )[0];

      if (latestReport?.report_id) {
        const newParams = new URLSearchParams(searchParams);
        newParams.set('reportId', String(latestReport.report_id));
        setSearchParams(newParams, { replace: true });
      }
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
            if (idx === 0) {
              label = 'Last Week Report';
            } else {
              const startDate = new Date(date);
              startDate.setDate(date.getDate() - 7);
              const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
              label = `${startDate.toLocaleDateString('en-US', options)} - ${date.toLocaleDateString('en-US', options)}`;
            }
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

      // For Weekly, limit to last 4 as per requirement
      const limitedSubItems = cat.id === 'Weekly' ? subItems.slice(0, 4) : subItems;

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

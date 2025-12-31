import { Box } from '@mui/material';
import { useSearchParams } from 'react-router';
// import { reportsData } from '../../mock-data/reports-data'; // Removing static data dependency
import { CompanyCard, ReportCategoryCard } from './';
import { useReportsCardsStyles } from './ReportsCards.styles';
import { useStocksDetails } from '../../../../api-hooks/insights/useStocksDetails';
import { useCompanyReports } from '../../../../api-hooks/reports/useCompanyReports';
import { COMPONENT_LABELS, COMPONENT_COLORS } from '../../utils/constants';
import { useMemo, useEffect } from 'react';

const ReportsCards = () => {
  const styles = useReportsCardsStyles();
  const [searchParams, setSearchParams] = useSearchParams();
  const ticker = searchParams.get('ticker') || '';
  const selectedReportId = searchParams.get('reportId');

  const { data: stockDetails } = useStocksDetails(ticker);
  const { data: reports } = useCompanyReports(ticker);

  // Auto-select latest Weekly report if none selected as default
  useEffect(() => {
    if (reports && reports.length > 0 && !selectedReportId) {
      // 1. Try to find the latest Weekly report
      const weeklyReports = reports.filter(r => r.report_type === 'Weekly');
      const latestWeekly = weeklyReports.length > 0
        ? [...weeklyReports].sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())[0]
        : null;

      // 2. Fallback to absolute latest if no weekly exists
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

    return reportCategories.map(cat => ({
      ...cat,
      isActive: reports?.some(r => r.report_type === cat.id && String(r.report_id) === selectedReportId)
    }));
  }, [reports, selectedReportId]);

  const handleCategoryClick = (reportType: string) => {
    const latestReport = reports
      ?.filter((r) => r.report_type === reportType)
      .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())[0];

    if (latestReport?.report_id) {
      const newParams = new URLSearchParams(searchParams);
      newParams.set('reportId', String(latestReport.report_id));
      setSearchParams(newParams);
    }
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
          category={{ ...category, subItems: [] }}
          onToggle={() => handleCategoryClick(category.id)}
          isActive={category.isActive}
        />
      ))}
    </Box>
  );
};
export default ReportsCards;

import { useState, useMemo } from 'react';
import { Box, Typography, Skeleton } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { formatCurrency, formatCurrencyCompact } from '../../../../utils';
import { useEarningsOutlookStyles } from './EarningsOutlook.styles';
import { useStockFromTicker } from '../../../../hooks/useStockFromTicker';
import { useStocksEarningsOutlook } from '../../../../api-hooks/fundamentals/useStocksEarningsOutlook';
import { StocksEarningsOutlook } from '@ef-workspace/shared-utility';

type ViewType = 'EPS' | 'Revenue';

const EarningsOutlook = () => {
  const styles = useEarningsOutlookStyles();
  const [viewType, setViewType] = useState<ViewType>('EPS');
  const { stockId } = useStockFromTicker();
  const { data: apiData, isLoading } = useStocksEarningsOutlook(stockId);

  const processedData = useMemo(() => {
    if (!apiData) return null;

    // Normalize metric type for comparison
    const normalize = (s: string) => s.toLowerCase().trim();
    const targetMetric = normalize(viewType);

    const filteredMetric = apiData.filter(
      (d) => d.metric_type && normalize(d.metric_type) === targetMetric
    );

    const getSortableDate = (p: string) => {
      // YYYY-MM-DD
      if (/^\d{4}-\d{2}-\d{2}$/.test(p)) return p;
      // YYYY-Qn
      const match = p.match(/^(\d{4})-Q(\d)$/);
      if (match) {
        const year = parseInt(match[1]);
        const q = parseInt(match[2]);
        const month = q * 3;
        // Last day of month
        const lastDay = new Date(year, month, 0).getDate();
        return `${year}-${month.toString().padStart(2, '0')}-${lastDay}`;
      }
      return p; // Fallback, though sorting might be off
    };

    const today = new Date().toISOString().slice(0, 10);

    // Filter for future/current periods only
    const futureEstimates = filteredMetric.filter((d) => {
      if (!d.period) return false;
      const sortable = getSortableDate(d.period);
      return sortable >= today;
    });

    // Deduplicate by period - backend returns ordered by period, recorded_at DESC
    // So the first record we see for each period is the latest one.
    const deduplicated: StocksEarningsOutlook[] = [];
    const seenPeriods = new Set<string>();

    for (const d of futureEstimates) {
      if (d.period && !seenPeriods.has(d.period)) {
        deduplicated.push(d);
        seenPeriods.add(d.period);
      }
    }

    // Split into annual and quarterly
    const quarters = deduplicated
      .filter((d) => d.period && d.period.includes('Q'))
      .sort((a, b) =>
        getSortableDate(a.period || '').localeCompare(
          getSortableDate(b.period || '')
        )
      );

    const annuals = deduplicated
      .filter((d) => d.period && !d.period.includes('Q'))
      .sort((a, b) =>
        getSortableDate(a.period || '').localeCompare(
          getSortableDate(b.period || '')
        )
      );

    const currentQtr = quarters.length > 0 ? quarters[0] : null;
    const currentYear = annuals.length > 0 ? annuals[0] : null;
    const nextYear = annuals.length > 1 ? annuals[1] : null;

    return { currentQtr, currentYear, nextYear };
  }, [apiData, viewType]);

  const renderValue = (
    data: StocksEarningsOutlook | null | undefined,
    field: keyof StocksEarningsOutlook,
    isCurrency = true
  ) => {
    if (isLoading) return <Skeleton variant="text" width={40} />;
    if (!data || data[field] === undefined || data[field] === null) return '-';

    const val = data[field];
    if (field === 'num_estimates') return val;

    // Format using compact notation (1.2 B) and remove $ sign to match user request
    const decimals = 2; // Always 2 decimals for both EPS and Revenue
    return formatCurrencyCompact(val, decimals, true, true).replace('$', '');
  };

  const getPeriodLabel = (
    data: StocksEarningsOutlook | null | undefined,
    fallback: string
  ) => {
    if (isLoading) return <Skeleton variant="text" width={60} />;
    if (!data) return fallback;
    // If it's a date YYYY-MM-DD, maybe format it?
    // Screenshot shows "Current Year", "Next Year" as headers, but specific text "Current Qtr. (Dec 2023)".
    // The DB period is "2023-12-31".
    // Let's return the period from DB for now or the fallback logic?
    // Actually, let's try to format if it looks like a date.
    return data.period || fallback;
  };

  return (
    <CardLayout variant="black" sx={styles.container} height={500}>
      <Box sx={styles.content}>
        <Box sx={styles.header}>
          <Typography variant="h5" sx={styles.title}>
            Earnings Outlook
          </Typography>
          <Box sx={styles.toggleContainer}>
            <Box
              sx={styles.toggleButton(viewType === 'EPS')}
              onClick={() => setViewType('EPS')}
            >
              <Typography variant="body2">EPS</Typography>
            </Box>
            <Box
              sx={styles.toggleButton(viewType === 'Revenue')}
              onClick={() => setViewType('Revenue')}
            >
              <Typography variant="body2">Revenue</Typography>
            </Box>
          </Box>
        </Box>
        <Box component="table" sx={styles.table}>
          <Box component="thead">
            <Box component="tr">
              <Box component="th" sx={styles.tableHeaderFirst}></Box>
              <Box component="th" sx={styles.tableHeader}>
                <Typography variant="body2">Current Qtr.</Typography>
                <Typography variant="caption" color="text.secondary">
                  ({getPeriodLabel(processedData?.currentQtr, '-')})
                </Typography>
              </Box>
              <Box component="th" sx={styles.tableHeader}>
                <Typography variant="body2">Current Year</Typography>
                <Typography variant="caption" color="text.secondary">
                  ({getPeriodLabel(processedData?.currentYear, '-')})
                </Typography>
              </Box>
              <Box component="th" sx={styles.tableHeader}>
                <Typography variant="body2">Next Year</Typography>
                <Typography variant="caption" color="text.secondary">
                  ({getPeriodLabel(processedData?.nextYear, '-')})
                </Typography>
              </Box>
            </Box>
          </Box>
          <Box component="tbody">
            <Box component="tr">
              <Box component="td" sx={styles.tableCellFirst}>
                <Typography variant="body2">No. of Estimates</Typography>
              </Box>
              <Box component="td" sx={styles.tableCell}>
                <Typography variant="body2">
                  {renderValue(
                    processedData?.currentQtr,
                    'num_estimates',
                    false
                  )}
                </Typography>
              </Box>
              <Box component="td" sx={styles.tableCell}>
                <Typography variant="body2">
                  {renderValue(
                    processedData?.currentYear,
                    'num_estimates',
                    false
                  )}
                </Typography>
              </Box>
              <Box component="td" sx={styles.tableCell}>
                <Typography variant="body2">
                  {renderValue(processedData?.nextYear, 'num_estimates', false)}
                </Typography>
              </Box>
            </Box>
            <Box component="tr">
              <Box component="td" sx={styles.tableCellFirst}>
                <Typography variant="body2">Avg. Estimate</Typography>
              </Box>
              <Box component="td" sx={styles.tableCell}>
                <Typography variant="body2">
                  {renderValue(processedData?.currentQtr, 'avg_estimate')}
                </Typography>
              </Box>
              <Box component="td" sx={styles.tableCell}>
                <Typography variant="body2">
                  {renderValue(processedData?.currentYear, 'avg_estimate')}
                </Typography>
              </Box>
              <Box component="td" sx={styles.tableCell}>
                <Typography variant="body2">
                  {renderValue(processedData?.nextYear, 'avg_estimate')}
                </Typography>
              </Box>
            </Box>
            <Box component="tr">
              <Box component="td" sx={styles.tableCellFirst}>
                <Typography variant="body2">Low Estimate</Typography>
              </Box>
              <Box component="td" sx={styles.tableCell}>
                <Typography variant="body2">
                  {renderValue(processedData?.currentQtr, 'low_estimate')}
                </Typography>
              </Box>
              <Box component="td" sx={styles.tableCell}>
                <Typography variant="body2">
                  {renderValue(processedData?.currentYear, 'low_estimate')}
                </Typography>
              </Box>
              <Box component="td" sx={styles.tableCell}>
                <Typography variant="body2">
                  {renderValue(processedData?.nextYear, 'low_estimate')}
                </Typography>
              </Box>
            </Box>
            <Box component="tr">
              <Box component="td" sx={styles.tableCellFirst}>
                <Typography variant="body2">High Estimate</Typography>
              </Box>
              <Box component="td" sx={styles.tableCell}>
                <Typography variant="body2">
                  {renderValue(processedData?.currentQtr, 'high_estimate')}
                </Typography>
              </Box>
              <Box component="td" sx={styles.tableCell}>
                <Typography variant="body2">
                  {renderValue(processedData?.currentYear, 'high_estimate')}
                </Typography>
              </Box>
              <Box component="td" sx={styles.tableCell}>
                <Typography variant="body2">
                  {renderValue(processedData?.nextYear, 'high_estimate')}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default EarningsOutlook;

import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { earningsOutlookData } from '../../mock-data/earnings-outlook-data';
import { EarningsOutlookData } from '../../utils/types';
import { formatCurrency } from '../../../../utils';
import { useEarningsOutlookStyles } from './EarningsOutlook.styles';

type ViewType = 'peRatio' | 'sales';

const EarningsOutlook = () => {
  const styles = useEarningsOutlookStyles();
  const [viewType, setViewType] = useState<ViewType>('peRatio');
  const data: EarningsOutlookData = earningsOutlookData;
  const currentData = data[viewType];

  return (
    <CardLayout variant="black" sx={styles.container}>
      <Box sx={styles.content}>
        <Box sx={styles.header}>
          <Typography variant="h5" sx={styles.title}>
            Earnings Outlook
          </Typography>
          <Box sx={styles.toggleContainer}>
            <Box
              sx={styles.toggleButton(viewType === 'peRatio')}
              onClick={() => setViewType('peRatio')}
            >
              P/E Ratio
            </Box>
            <Box
              sx={styles.toggleButton(viewType === 'sales')}
              onClick={() => setViewType('sales')}
            >
              Sales
            </Box>
          </Box>
        </Box>
        <Box component="table" sx={styles.table}>
          <Box component="thead">
            <Box component="tr">
              <Box component="th" sx={styles.tableHeaderFirst}></Box>
              <Box component="th" sx={styles.tableHeader}>
                {currentData.currentQtr.period}
              </Box>
              <Box component="th" sx={styles.tableHeader}>
                {currentData.currentYear.period}
              </Box>
              <Box component="th" sx={styles.tableHeader}>
                {currentData.nextYear.period}
              </Box>
            </Box>
          </Box>
          <Box component="tbody">
            <Box component="tr">
              <Box component="td" sx={styles.tableCellFirst}>
                No. of Estimates
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {currentData.currentQtr.numberOfEstimates}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {currentData.currentYear.numberOfEstimates}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {currentData.nextYear.numberOfEstimates}
              </Box>
            </Box>
            <Box component="tr">
              <Box component="td" sx={styles.tableCellFirst}>
                Avg. Estimate
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.currentQtr.avgEstimate, 2)}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.currentYear.avgEstimate, 2)}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.nextYear.avgEstimate, 2)}
              </Box>
            </Box>
            <Box component="tr">
              <Box component="td" sx={styles.tableCellFirst}>
                Low Estimate
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.currentQtr.lowEstimate, 2)}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.currentYear.lowEstimate, 2)}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.nextYear.lowEstimate, 2)}
              </Box>
            </Box>
            <Box component="tr">
              <Box component="td" sx={styles.tableCellFirst}>
                High Estimate
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.currentQtr.highEstimate, 2)}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.currentYear.highEstimate, 2)}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.nextYear.highEstimate, 2)}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default EarningsOutlook;

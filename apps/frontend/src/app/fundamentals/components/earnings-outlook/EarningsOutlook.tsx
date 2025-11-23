import { useState } from 'react';
import { Box, Typography, useTheme, alpha } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { earningsOutlookData } from '../../mock-data/earnings-outlook-data';
import { EarningsOutlookData } from '../../utils/types';

type ViewType = 'peRatio' | 'sales';

const useEarningsOutlookStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
    },
    content: {
      ...commonStyles.flexColumnGap(2),
      padding: theme.spacing(2),
    },
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h5.fontSize || '18px',
      fontWeight: theme.typography.h5.fontWeight || 600,
      lineHeight: 1.25,
    },
    toggleContainer: {
      ...commonStyles.flexRowGap(1),
    },
    toggleButton: (isActive: boolean) => ({
      padding: `${theme.spacing(0.5)} ${theme.spacing(1.5)}`,
      ...commonStyles.borderRadius(1),
      border: `1px solid ${themeColors.lightBlue}`,
      backgroundColor: isActive ? themeColors.lightBlue : 'transparent',
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      '&:hover': {
        opacity: 0.8,
      },
    }),
    table: {
      width: '100%',
      borderCollapse: 'collapse',
    },
    tableHeader: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      textAlign: 'left',
      padding: theme.spacing(1, 1.5),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    tableHeaderFirst: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      textAlign: 'left',
      padding: theme.spacing(1, 1.5),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      width: '40%',
    },
    tableCell: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      padding: theme.spacing(1, 1.5),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    tableCellFirst: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      padding: theme.spacing(1, 1.5),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
  };
};

const EarningsOutlook = () => {
  const styles = useEarningsOutlookStyles();
  const [viewType, setViewType] = useState<ViewType>('peRatio');
  const data: EarningsOutlookData = earningsOutlookData;
  const currentData = data[viewType];

  const formatCurrency = (value: number) => {
    return `$${value.toFixed(2)}`;
  };

  return (
    <CardLayout variant="black" sx={styles.container}>
      <Box sx={styles.content}>
        <Box sx={styles.header}>
          <Typography sx={styles.title}>Earnings Outlook</Typography>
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
                {formatCurrency(currentData.currentQtr.avgEstimate)}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.currentYear.avgEstimate)}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.nextYear.avgEstimate)}
              </Box>
            </Box>
            <Box component="tr">
              <Box component="td" sx={styles.tableCellFirst}>
                Low Estimate
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.currentQtr.lowEstimate)}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.currentYear.lowEstimate)}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.nextYear.lowEstimate)}
              </Box>
            </Box>
            <Box component="tr">
              <Box component="td" sx={styles.tableCellFirst}>
                High Estimate
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.currentQtr.highEstimate)}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.currentYear.highEstimate)}
              </Box>
              <Box component="td" sx={styles.tableCell}>
                {formatCurrency(currentData.nextYear.highEstimate)}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default EarningsOutlook;

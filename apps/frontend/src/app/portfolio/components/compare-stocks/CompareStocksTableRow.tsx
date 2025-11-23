import { TableCell, TableRow, Typography, useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { StockData, ComparisonMetric } from '../../utils/types';
import { ComponentLabels } from '../../utils/constants';

interface CompareStocksTableRowProps {
  metric: ComparisonMetric;
  stocks: StockData[];
}

const useCompareStocksTableRowStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    bodyRow: {
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
      },
      '&:last-child td': {
        borderBottom: 'none',
      },
    },
    metricCell: {
      color: themeColors.white,
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
    },
    metricText: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    valueCell: {
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
      textAlign: 'center' as const,
    },
    valueText: {
      color: themeColors.green,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    noDataText: {
      color: alpha(themeColors.white, 0.5),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    industryCell: {
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
    },
    industryText: {
      color: alpha(themeColors.white, 0.6),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
  };
};

const CompareStocksTableRow = ({
  metric,
  stocks,
}: CompareStocksTableRowProps) => {
  const styles = useCompareStocksTableRowStyles();

  return (
    <TableRow sx={styles.bodyRow}>
      <TableCell sx={styles.metricCell}>
        <Typography variant="body2" sx={styles.metricText}>
          {metric.label}
        </Typography>
      </TableCell>
      {stocks.map((stock, index) => {
        const value = stock.comparisonMetrics?.[metric.key] ?? null;
        return (
          <TableCell key={`${stock.ticker}-${index}`} sx={styles.valueCell}>
            {value !== null ? (
              <Typography variant="body2" sx={styles.valueText}>
                {metric.format(value)}
              </Typography>
            ) : (
              <Typography variant="body2" sx={styles.noDataText}>
                {ComponentLabels.NO_DATA}
              </Typography>
            )}
          </TableCell>
        );
      })}
      <TableCell sx={styles.industryCell}>
        <Typography variant="body2" sx={styles.industryText}>
          {metric.industryAverage}
        </Typography>
      </TableCell>
    </TableRow>
  );
};

export default CompareStocksTableRow;


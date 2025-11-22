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
      padding: theme.spacing(1.5, 2),
      whiteSpace: 'nowrap' as const,
    },
    valueCell: {
      padding: theme.spacing(1.5, 2),
      whiteSpace: 'nowrap' as const,
      textAlign: 'center' as const,
    },
    valueText: {
      color: themeColors.green,
    },
    noDataText: {
      color: alpha(themeColors.white, 0.5),
    },
    industryCell: {
      padding: theme.spacing(1.5, 2),
      whiteSpace: 'nowrap' as const,
    },
    industryText: {
      color: alpha(themeColors.white, 0.6),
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
        <Typography variant="body2">{metric.label}</Typography>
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


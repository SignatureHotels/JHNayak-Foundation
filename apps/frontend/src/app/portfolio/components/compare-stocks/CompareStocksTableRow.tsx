import { TableCell, TableRow, Typography } from '@mui/material';
import { StockData, ComparisonMetric } from '../../utils/types';
import { ComponentLabels } from '../../utils/constants';
import { useCompareStocksTableRowStyles } from './CompareStocksTableRow.styles';

interface CompareStocksTableRowProps {
  metric: ComparisonMetric;
  stocks: StockData[];
}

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

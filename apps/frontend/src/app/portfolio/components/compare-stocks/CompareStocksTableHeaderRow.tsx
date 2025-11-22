import { TableCell, TableRow, Typography, useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { StockData } from '../../utils/types';
import { ComponentLabels } from '../../utils/constants';

interface CompareStocksTableHeaderRowProps {
  stocks: StockData[];
}

const useCompareStocksTableHeaderRowStyles = () => {
  const theme = useTheme();

  return {
    headerRow: {
      '&:hover': {
        backgroundColor: 'transparent',
      },
    },
    metricHeaderCell: {
      color: themeColors.white,
      padding: theme.spacing(1.5, 2),
      whiteSpace: 'nowrap' as const,
      backgroundColor: 'transparent',
    },
    companyHeaderCell: {
      padding: theme.spacing(1.5, 2),
      whiteSpace: 'nowrap' as const,
      backgroundColor: 'transparent',
      borderBottom: `2px solid ${themeColors.lightBlue}`,
      borderRadius: 0,
    },
    companyHeaderText: {
      color: themeColors.lightBlue,
      fontWeight: theme.typography.button.fontWeight,
    },
    industryHeaderCell: {
      color: themeColors.white,
      padding: theme.spacing(1.5, 2),
      whiteSpace: 'nowrap' as const,
      backgroundColor: 'transparent',
    },
  };
};

const CompareStocksTableHeaderRow = ({
  stocks,
}: CompareStocksTableHeaderRowProps) => {
  const styles = useCompareStocksTableHeaderRowStyles();

  return (
    <TableRow sx={styles.headerRow}>
      <TableCell sx={styles.metricHeaderCell}>
        <Typography variant="body2">{ComponentLabels.METRIC}</Typography>
      </TableCell>
      {stocks.map((stock, index) => (
        <TableCell
          key={`${stock.ticker}-${index}`}
          sx={styles.companyHeaderCell}
        >
          <Typography variant="body2" sx={styles.companyHeaderText}>
            {stock.company.toUpperCase()}
          </Typography>
        </TableCell>
      ))}
      <TableCell sx={styles.industryHeaderCell}>
        <Typography variant="body2">
          {ComponentLabels.INDUSTRY_AVERAGE}
        </Typography>
      </TableCell>
    </TableRow>
  );
};

export default CompareStocksTableHeaderRow;

import { TableCell, TableRow, Typography, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { StockData } from '../../utils/types';
import { ComponentLabels } from '../../utils/constants';

interface CompareStocksTableHeaderRowProps {
  stocks: StockData[];
}

const useCompareStocksTableHeaderRowStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerRow: {
      '&:hover': {
        backgroundColor: 'transparent',
      },
    },
    metricHeaderCell: {
      color: themeColors.white,
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
      backgroundColor: 'transparent',
    },
    metricHeaderText: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    companyHeaderCell: {
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
      backgroundColor: 'transparent',
      borderBottom: `2px solid ${themeColors.lightBlue}`,
      borderRadius: 0,
    },
    companyHeaderText: {
      color: themeColors.lightBlue,
      fontWeight: theme.typography.button.fontWeight,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
    },
    industryHeaderCell: {
      color: themeColors.white,
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      whiteSpace: 'nowrap' as const,
      backgroundColor: 'transparent',
    },
    industryHeaderText: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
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
        <Typography variant="body2" sx={styles.metricHeaderText}>
          {ComponentLabels.METRIC}
        </Typography>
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
        <Typography variant="body2" sx={styles.industryHeaderText}>
          {ComponentLabels.INDUSTRY_AVERAGE}
        </Typography>
      </TableCell>
    </TableRow>
  );
};

export default CompareStocksTableHeaderRow;

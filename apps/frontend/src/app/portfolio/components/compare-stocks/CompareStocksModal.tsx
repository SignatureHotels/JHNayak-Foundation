import {
  Dialog,
  DialogContent,
  useTheme,
  Table,
  TableBody,
  TableContainer,
  TableHead,
  alpha,
} from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { StockData, ComparisonMetric } from '../../utils/types';
import { comparisonMetrics } from '../../dummy-data/comparison-metrics-data';
import CompareStocksModalHeader from './CompareStocksModalHeader';
import CompareStocksTableHeaderRow from './CompareStocksTableHeaderRow';
import CompareStocksTableRow from './CompareStocksTableRow';

interface CompareStocksModalProps {
  open: boolean;
  onClose: () => void;
  selectedStocks: StockData[];
  metrics?: ComparisonMetric[];
}

const useCompareStocksModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    dialog: {
      '& .MuiDialog-container': {
        alignItems: 'flex-start',
        ...commonStyles.paddingTop(4),
      },
    },
    dialogPaper: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      maxHeight: '90vh',
      ...commonStyles.flexColumnGap(0),
    },
    content: {
      ...commonStyles.paddingX(3),
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.paddingTop(2),
      ...commonStyles.paddingBottom(3),
      flex: 1,
      overflow: 'auto',
    },
    tableContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      maxHeight: 'calc(90vh - 200px)',
      overflowY: 'auto',
      '&::-webkit-scrollbar': {
        width: '8px',
      },
      '&::-webkit-scrollbar-track': {
        backgroundColor: themeColors.black,
        ...commonStyles.borderRadius(0.5),
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: themeColors.grey2,
        ...commonStyles.borderRadius(0.5),
        '&:hover': {
          backgroundColor: alpha(themeColors.white, 0.2),
        },
      },
    },
    table: {
      backgroundColor: 'transparent',
      '& .MuiTableCell-root': {
        borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      },
    },
  };
};

const CompareStocksModal = ({
  open,
  onClose,
  selectedStocks,
  metrics = comparisonMetrics,
}: CompareStocksModalProps) => {
  const styles = useCompareStocksModalStyles();

  const handleDownload = () => {
    // Handle download logic
  };

  // Filter stocks that have comparison metrics and require at least 2 stocks
  const stocksWithMetrics = selectedStocks.filter(
    (stock) => stock.comparisonMetrics
  );

  if (stocksWithMetrics.length < 2) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      sx={styles.dialog}
      slotProps={{
        paper: {
          sx: styles.dialogPaper,
        },
      }}
    >
      <CompareStocksModalHeader onClose={onClose} onDownload={handleDownload} />

      <DialogContent sx={styles.content}>
        <TableContainer sx={styles.tableContainer}>
          <Table sx={styles.table}>
            <TableHead>
              <CompareStocksTableHeaderRow stocks={stocksWithMetrics} />
            </TableHead>
            <TableBody>
              {metrics.map((metric) => (
                <CompareStocksTableRow
                  key={metric.label}
                  metric={metric}
                  stocks={stocksWithMetrics}
                />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
    </Dialog>
  );
};

export default CompareStocksModal;

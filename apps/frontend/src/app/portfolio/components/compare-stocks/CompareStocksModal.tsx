import {
  Dialog,
  DialogContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  Typography,
  Button,
  IconButton,
} from '@mui/material';
import Icon from '@mdi/react';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { StockData, ComparisonMetric } from '../../utils/types';
import { comparisonMetrics } from '../../dummy-data/comparison-metrics-data';
import { ComponentIcons, ComponentLabels } from '../../utils/constants';
import CompareStocksTableRow from './CompareStocksTableRow';
import { useCompareStocksModalStyles } from './CompareStocksModal.styles';

interface CompareStocksModalProps {
  open: boolean;
  onClose: () => void;
  selectedStocks: StockData[];
  metrics?: ComparisonMetric[];
}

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
      <Box sx={styles.headerContainer}>
        <SectionHeader
          title={
            <Box sx={styles.titleContainer}>
              <Icon
                path={ComponentIcons.COMPARE_STOCKS}
                size={1}
                color={styles.iconColor}
              />
              <Typography variant="h5" sx={styles.title}>
                {ComponentLabels.COMPARE_STOCKS}
              </Typography>
            </Box>
          }
          innerHeader={true}
          rightComponent={
            <Box sx={styles.headerActions}>
              <Button
                startIcon={<Icon path={ComponentIcons.DOWNLOAD} size={1} />}
                sx={styles.downloadButton}
                onClick={handleDownload}
              >
                {ComponentLabels.DOWNLOAD}
              </Button>
              <IconButton
                onClick={onClose}
                sx={styles.closeButton}
                size="small"
              >
                <Icon path={ComponentIcons.CLOSE} size={1} />
              </IconButton>
            </Box>
          }
        />
      </Box>

      <DialogContent sx={styles.content}>
        <TableContainer sx={styles.tableContainer}>
          <Table sx={styles.table}>
            <TableHead>
              <TableRow sx={styles.headerRow}>
                <TableCell sx={styles.metricHeaderCell}>
                  <Typography variant="body2" sx={styles.metricHeaderText}>
                    {ComponentLabels.METRIC}
                  </Typography>
                </TableCell>
                {stocksWithMetrics.map((stock, index) => (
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

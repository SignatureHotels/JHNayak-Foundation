import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  IconButton,
} from '@mui/material';
import Icon from '@mdi/react';
import { useMemo } from 'react';
import { ColDef, ICellRendererParams } from 'ag-grid-community';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { StockData, ComparisonMetric } from '../../utils/types';
import { comparisonMetrics } from '../../dummy-data/comparison-metrics-data';
import { ComponentIcons, ComponentLabels } from '../../utils/constants';
import { CommonGrid } from '../../../../components/common-grid';
import {
  useCompareStocksModalStyles,
  useCompareStocksGridStyles,
} from './CompareStocksModal.styles';

interface CompareStocksModalProps {
  open: boolean;
  onClose: () => void;
  selectedStocks: StockData[];
  metrics?: ComparisonMetric[];
}

interface ComparisonRowData {
  metric: string;
  metricLabel: string;
  [stockTicker: string]: string | number; // Dynamic stock columns
  industryAverage: string;
}

const CompareStocksModal = ({
  open,
  onClose,
  selectedStocks,
  metrics = comparisonMetrics,
}: CompareStocksModalProps) => {
  const styles = useCompareStocksModalStyles();
  const gridStyles = useCompareStocksGridStyles();

  const handleDownload = () => {
    // Handle download logic
  };

  // Transform data for grid format - use all selected stocks, not just those with metrics
  const gridData = useMemo<ComparisonRowData[]>(() => {
    return metrics.map((metric) => {
      const row: ComparisonRowData = {
        metric: metric.key,
        metricLabel: metric.label,
        industryAverage: metric.industryAverage,
      };

      // Add each stock's value as a column (show "No Data" if comparisonMetrics is missing)
      selectedStocks.forEach((stock) => {
        const value = stock.comparisonMetrics?.[metric.key] ?? null;
        row[stock.ticker] =
          value !== null ? metric.format(value) : ComponentLabels.NO_DATA;
      });

      return row;
    });
  }, [metrics, selectedStocks]);

  // Create column definitions dynamically
  const columnDefs = useMemo<ColDef<ComparisonRowData>[]>(() => {
    const cols: ColDef<ComparisonRowData>[] = [
      {
        field: 'metricLabel',
        headerName: ComponentLabels.METRIC,
        flex: 1,
        minWidth: 200,
        pinned: 'left',
        cellStyle: gridStyles.metricCell,
        headerStyle: styles.metricHeaderCell,
        cellRenderer: (params: ICellRendererParams<ComparisonRowData>) => (
          <Typography variant="body2" sx={gridStyles.metricText}>
            {params.value}
          </Typography>
        ),
      },
    ];

    // Add a column for each selected stock
    selectedStocks.forEach((stock) => {
      cols.push({
        field: stock.ticker,
        headerName: stock.company.toUpperCase(),
        flex: 1,
        minWidth: 150,
        cellStyle: gridStyles.valueCell,
        headerStyle: styles.companyHeaderCell as Record<
          string,
          string | number
        >,
        cellRenderer: (params: ICellRendererParams<ComparisonRowData>) => {
          const value = params.value;
          const isNoData = value === ComponentLabels.NO_DATA;
          return (
            <Typography
              variant="body2"
              sx={isNoData ? gridStyles.noDataText : gridStyles.valueText}
            >
              {value}
            </Typography>
          );
        },
      });
    });

    // Add industry average column
    cols.push({
      field: 'industryAverage',
      headerName: ComponentLabels.INDUSTRY_AVERAGE,
      flex: 1,
      minWidth: 200,
      cellStyle: gridStyles.industryCell,
      headerStyle: styles.industryHeaderCell,
      cellRenderer: (params: ICellRendererParams<ComparisonRowData>) => (
        <Typography variant="body2" sx={gridStyles.industryText}>
          {params.value}
        </Typography>
      ),
    });

    return cols;
  }, [selectedStocks, styles, gridStyles]);

  // Require at least 2 stocks to show the modal
  if (selectedStocks.length < 2) {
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
        <Box sx={styles.gridContainer}>
          <CommonGrid
            rowModelType="clientSide"
            rowData={gridData}
            columnDefs={columnDefs}
            gridContainerStyle={styles.gridContainerStyle}
            height={styles.gridHeight}
            rowHeight={56}
            headerHeight={48}
            suppressRowClickSelection={true}
            rowSelection={undefined}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default CompareStocksModal;

import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  IconButton,
  TextField,
  Autocomplete,
  CircularProgress,
} from '@mui/material';
import Icon from '@mdi/react';
import { useMemo, useState } from 'react';
import { ColDef, ICellRendererParams } from 'ag-grid-community';
import { TickerSearch } from '@ef-workspace/shared-utility';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { StockData, ComparisonMetric } from '../../utils/types';
import { comparisonMetrics } from '../../dummy-data/comparison-metrics-data';
import { ComponentIcons, ComponentLabels } from '../../utils/constants';
import { CommonGrid } from '../../../../components/common-grid';
import { useTickerSearch } from '../../../../api-hooks/portfolio/useTickerSearch';
import { useCompareStocks } from '../../../../api-hooks/compare-stocks/useCompareStocks';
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
  tickerOne: string;
  tickerTwo: string;
  industryAverage: string;
}

const getTickerSearchLabel = (stock: TickerSearch) => {
  const ticker =
    stock.canonical_ticker ||
    stock.canonical_symbol ||
    stock.provider_symbol ||
    stock.provider_ticker ||
    stock.ticker ||
    stock.symbol ||
    '';
  const company = stock.company_name || '';
  return [ticker, company].filter(Boolean).join(' - ');
};

const getTickerSearchCompareTicker = (stock: TickerSearch | null) =>
  (
    stock?.provider_symbol ||
    stock?.provider_ticker ||
    stock?.canonical_symbol ||
    stock?.canonical_ticker ||
    stock?.ticker ||
    stock?.symbol ||
    ''
  ).trim();

const getTickerSearchColumnLabel = (
  stock: TickerSearch | null,
  fallback: string
) => stock?.company_name || getTickerSearchCompareTicker(stock) || fallback;

const escapeCsvCell = (value: string | number) => {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

const sanitizeFilenamePart = (value: string) =>
  value.trim().replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');

const CompareStocksModal = ({
  open,
  onClose,
  selectedStocks,
  metrics = comparisonMetrics,
}: CompareStocksModalProps) => {
  const styles = useCompareStocksModalStyles();
  const gridStyles = useCompareStocksGridStyles();
  const [tickerOneInput, setTickerOneInput] = useState('');
  const [tickerTwoInput, setTickerTwoInput] = useState('');
  const [tickerOne, setTickerOne] = useState<TickerSearch | null>(null);
  const [tickerTwo, setTickerTwo] = useState<TickerSearch | null>(null);
  const [tickerOneOpen, setTickerOneOpen] = useState(false);
  const [tickerTwoOpen, setTickerTwoOpen] = useState(false);
  const compareStocksMutation = useCompareStocks();

  const tickerOneQuery = useTickerSearch(tickerOneInput, 25, 0, {
    enabled: tickerOneOpen || tickerOneInput.trim().length > 0,
  });
  const tickerTwoQuery = useTickerSearch(tickerTwoInput, 25, 0, {
    enabled: tickerTwoOpen || tickerTwoInput.trim().length > 0,
  });

  const resetComparison = () => {
    if (compareStocksMutation.data || compareStocksMutation.isError) {
      compareStocksMutation.reset();
    }
  };

  const handleTickerCompare = () => {
    const tickers = [
      getTickerSearchCompareTicker(tickerOne),
      getTickerSearchCompareTicker(tickerTwo),
    ].filter(Boolean);

    if (tickers.length < 2) {
      return;
    }

    compareStocksMutation.mutate({ tickers });
  };

  const comparisonSlots = useMemo(
    () => [
      {
        field: 'tickerOne' as const,
        label: getTickerSearchColumnLabel(
          tickerOne,
          selectedStocks[0]?.company || 'Ticker 1'
        ),
        compareTicker: tickerOne
          ? compareStocksMutation.data?.tickers[0]?.ticker ||
            getTickerSearchCompareTicker(tickerOne)
          : '',
        stock: selectedStocks[0],
      },
      {
        field: 'tickerTwo' as const,
        label: getTickerSearchColumnLabel(
          tickerTwo,
          selectedStocks[1]?.company || 'Ticker 2'
        ),
        compareTicker: tickerTwo
          ? compareStocksMutation.data?.tickers[1]?.ticker ||
            getTickerSearchCompareTicker(tickerTwo)
          : '',
        stock: selectedStocks[1],
      },
    ],
    [compareStocksMutation.data?.tickers, selectedStocks, tickerOne, tickerTwo]
  );

  // Transform data for grid format.
  const gridData = useMemo<ComparisonRowData[]>(() => {
    if (compareStocksMutation.data?.metrics?.length) {
      return compareStocksMutation.data.metrics.map((metric) => {
        const row: ComparisonRowData = {
          metric: metric.key,
          metricLabel: metric.label,
          tickerOne: ComponentLabels.NO_DATA,
          tickerTwo: ComponentLabels.NO_DATA,
          industryAverage:
            metric.industry_average?.display_value || ComponentLabels.NO_DATA,
        };

        comparisonSlots.forEach(({ field, compareTicker }) => {
          row[field] =
            metric.values?.[compareTicker]?.display_value ||
            ComponentLabels.NO_DATA;
        });

        return row;
      });
    }

    return metrics.map((metric) => {
      const row: ComparisonRowData = {
        metric: metric.key,
        metricLabel: metric.label,
        tickerOne: ComponentLabels.NO_DATA,
        tickerTwo: ComponentLabels.NO_DATA,
        industryAverage: ComponentLabels.NO_DATA,
      };

      comparisonSlots.forEach(({ field, stock }) => {
        const value = stock?.comparisonMetrics?.[metric.key] ?? null;
        row[field] =
          value !== null ? metric.format(value) : ComponentLabels.NO_DATA;
      });

      return row;
    });
  }, [compareStocksMutation.data?.metrics, comparisonSlots, metrics]);

  const canCompare =
    !!getTickerSearchCompareTicker(tickerOne) &&
    !!getTickerSearchCompareTicker(tickerTwo) &&
    !compareStocksMutation.isPending;

  const handleDownload = () => {
    const headers = [
      ComponentLabels.METRIC,
      comparisonSlots[0]?.label || 'Ticker 1',
      comparisonSlots[1]?.label || 'Ticker 2',
      ComponentLabels.INDUSTRY_AVERAGE,
    ];

    const csvRows = [
      headers,
      ...gridData.map((row) => [
        row.metricLabel,
        row.tickerOne,
        row.tickerTwo,
        row.industryAverage,
      ]),
    ];

    const csv = csvRows
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const tickerOneName =
      sanitizeFilenamePart(getTickerSearchCompareTicker(tickerOne)) ||
      'ticker-1';
    const tickerTwoName =
      sanitizeFilenamePart(getTickerSearchCompareTicker(tickerTwo)) ||
      'ticker-2';

    link.href = url;
    link.download = `compare-stocks-${tickerOneName}-vs-${tickerTwoName}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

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

    comparisonSlots.forEach((slot) => {
      cols.push({
        field: slot.field,
        headerName: slot.label.toUpperCase(),
        flex: 1,
        minWidth: 150,
        cellStyle: gridStyles.valueCell,
        headerStyle: styles.companyHeaderCell as Record<
          string,
          string | number
        >,
        headerClass: 'compare-stocks-centered-header',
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
      headerClass: 'compare-stocks-centered-header',
      cellRenderer: (params: ICellRendererParams<ComparisonRowData>) => (
        <Typography variant="body2" sx={gridStyles.industryText}>
          {params.value}
        </Typography>
      ),
    });

    return cols;
  }, [comparisonSlots, styles, gridStyles]);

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
              <Box sx={styles.titleTextContainer}>
                <Icon
                  path={ComponentIcons.COMPARE_STOCKS}
                  size={1}
                  color={styles.iconColor}
                />
                <Typography variant="h5" sx={styles.title}>
                  {ComponentLabels.COMPARE_STOCKS}
                </Typography>
              </Box>
              <Box sx={styles.searchControls}>
                <Autocomplete<TickerSearch>
                  open={tickerOneOpen}
                  onOpen={() => setTickerOneOpen(true)}
                  onClose={() => setTickerOneOpen(false)}
                  value={tickerOne}
                  inputValue={tickerOneInput}
                  options={tickerOneQuery.data || []}
                  loading={tickerOneQuery.isFetching}
                  filterOptions={(options) => options}
                  getOptionLabel={getTickerSearchLabel}
                  isOptionEqualToValue={(option, value) =>
                    getTickerSearchCompareTicker(option) ===
                    getTickerSearchCompareTicker(value)
                  }
                  onInputChange={(_, value, reason) => {
                    setTickerOneInput(value);
                    if (reason === 'input' && tickerOne) {
                      setTickerOne(null);
                      resetComparison();
                    }
                    if (reason === 'clear') {
                      setTickerOne(null);
                      resetComparison();
                    }
                  }}
                  onChange={(_, value) => {
                    setTickerOne(value);
                    setTickerOneInput(value ? getTickerSearchLabel(value) : '');
                    resetComparison();
                  }}
                  size="small"
                  sx={styles.tickerInput}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Ticker 1"
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {tickerOneQuery.isFetching ? (
                              <CircularProgress color="inherit" size={16} />
                            ) : null}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                />
                <Autocomplete<TickerSearch>
                  open={tickerTwoOpen}
                  onOpen={() => setTickerTwoOpen(true)}
                  onClose={() => setTickerTwoOpen(false)}
                  value={tickerTwo}
                  inputValue={tickerTwoInput}
                  options={tickerTwoQuery.data || []}
                  loading={tickerTwoQuery.isFetching}
                  filterOptions={(options) => options}
                  getOptionLabel={getTickerSearchLabel}
                  isOptionEqualToValue={(option, value) =>
                    getTickerSearchCompareTicker(option) ===
                    getTickerSearchCompareTicker(value)
                  }
                  onInputChange={(_, value, reason) => {
                    setTickerTwoInput(value);
                    if (reason === 'input' && tickerTwo) {
                      setTickerTwo(null);
                      resetComparison();
                    }
                    if (reason === 'clear') {
                      setTickerTwo(null);
                      resetComparison();
                    }
                  }}
                  onChange={(_, value) => {
                    setTickerTwo(value);
                    setTickerTwoInput(value ? getTickerSearchLabel(value) : '');
                    resetComparison();
                  }}
                  size="small"
                  sx={styles.tickerInput}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="Ticker 2"
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {tickerTwoQuery.isFetching ? (
                              <CircularProgress color="inherit" size={16} />
                            ) : null}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  )}
                />
                <Button
                  variant="contained"
                  color="primary"
                  size="small"
                  onClick={handleTickerCompare}
                  disabled={!canCompare}
                  sx={styles.compareActionButton}
                >
                  {compareStocksMutation.isPending ? 'Comparing' : 'Compare'}
                </Button>
              </Box>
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
        {compareStocksMutation.isError && (
          <Typography variant="body2" color="error" sx={styles.errorText}>
            {compareStocksMutation.error?.message ||
              'Comparison unavailable for this pair at the moment'}
          </Typography>
        )}
        <Box sx={styles.gridContainer}>
          <CommonGrid
            rowModelType="clientSide"
            rowData={gridData}
            columnDefs={columnDefs}
            customStyles={styles.agGridCustomStyles}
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

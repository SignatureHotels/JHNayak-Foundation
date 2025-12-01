import { useState, useRef, lazy, Suspense, useMemo } from 'react';
import { ColDef, ICellRendererParams } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import { useNavigate } from 'react-router';
import { StockData } from '../../utils/types';
import { themeColors } from '../../../../theme/palette';
import { CardLayout } from '../../../../components/card-layout';
import { formatNumber, formatCurrency } from '../../../../utils';
import { CellRenderer } from './';
import {
  SectionHeader,
  LoadingFallbackComponents,
} from '../../../../components';
import { CommonGrid } from '../../../../components/common-grid';
import { Box, Button, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { mdiCompareHorizontal } from '@mdi/js';
import { useStocksGridStyles } from './StocksGrid.styles';
import { usePortfolioStocksDetails } from '../../../../api-hooks/portfolio/usePortfolioStocksDetails';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';

interface StocksGridProps {
  data?: StockData[];
}

/**
 * Converts volume_30d number to 'Low' | 'Medium' | 'High'
 * You can adjust the thresholds based on your business logic
 */
const getVolumeLevel = (
  volume: number | null | undefined
): 'Low' | 'Medium' | 'High' => {
  if (volume === null || volume === undefined) {
    return 'Low';
  }
  // Adjust these thresholds based on your data distribution
  if (volume < 1000000) {
    return 'Low';
  } else if (volume < 10000000) {
    return 'Medium';
  } else {
    return 'High';
  }
};

/**
 * Maps PortfolioStocksDetails from API to StockData format for the grid
 * Deduplicates stocks by ticker (keeps the first occurrence)
 */
const mapPortfolioStocksDetailsToStockData = (
  apiData: PortfolioStocksDetails[]
): StockData[] => {
  // Deduplicate by ticker - use a Map to keep only the first occurrence
  const uniqueStocksMap = new Map<string, PortfolioStocksDetails>();

  apiData.forEach((item) => {
    const ticker = item.ticker || '';
    // Only add if we haven't seen this ticker before
    if (ticker && !uniqueStocksMap.has(ticker)) {
      uniqueStocksMap.set(ticker, item);
    }
  });

  // Convert to StockData array
  return Array.from(uniqueStocksMap.values()).map((item) => ({
    ticker: item.ticker || '',
    company: item.company_name || '',
    quantity: item.quantity || 0,
    lastPrice: item.last_price_usd || 0,
    value: item.value_usd || 0,
    dailyChange: item.day_price_change_pct || 0,
    volume_30d: getVolumeLevel(item.volume_30d),
    sentiment: item.sentiment_score || 0,
    flag: item.stock_flags || '',
  }));
};

const CompareStocksModal = lazy(
  () => import('../compare-stocks/CompareStocksModal')
);

// Company cell renderer component
const CompanyCellRenderer = (params: ICellRendererParams<StockData>) => {
  const navigate = useNavigate();
  const styles = useStocksGridStyles();

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row selection
    if (params.data?.ticker) {
      navigate(
        `/stock-analysis/insights?ticker=${encodeURIComponent(
          params.data.ticker
        )}`
      );
    }
  };

  return (
    <Typography
      variant="body1"
      sx={styles.companyLink}
      onClick={handleClick}
      component="span"
    >
      {params.value}
    </Typography>
  );
};

const getColumnDefs = (
  styles: ReturnType<typeof useStocksGridStyles>,
  CompanyCellRendererComponent: React.ComponentType<
    ICellRendererParams<StockData>
  >
): ColDef<StockData>[] => [
  {
    field: 'ticker',
    headerName: 'Ticker',
    flex: 1,
    minWidth: 40,
    cellStyle: styles.tickerCell,
    headerStyle: styles.tickerHeader,
  },
  {
    field: 'company',
    headerName: 'Company',
    flex: 2,
    minWidth: 200,
    cellStyle: styles.companyCell,
    headerStyle: styles.companyHeader,
    cellRenderer: CompanyCellRendererComponent,
  },
  {
    field: 'quantity',
    headerName: 'Qty',
    flex: 1,
    minWidth: 40,
    hide: false,
    cellStyle: styles.numericCell,
    headerStyle: styles.numericHeader,
    valueFormatter: (params) => {
      if (params.value == null) return '';
      return formatNumber(params.value);
    },
  },
  {
    field: 'lastPrice',
    headerName: 'Last',
    flex: 1,
    minWidth: 60,
    cellStyle: styles.numericCell,
    headerStyle: styles.numericHeader,
    valueFormatter: (params) => {
      if (params.value == null) return '$0.00';
      return formatCurrency(params.value, 2);
    },
  },
  {
    field: 'value',
    headerName: 'Value',
    flex: 1,
    minWidth: 100,
    cellStyle: styles.numericCell,
    headerStyle: styles.numericHeader,
    valueFormatter: (params) => {
      if (params.value == null) return '$0.00';
      return formatCurrency(params.value, 2);
    },
  },
  {
    field: 'dailyChange',
    headerName: 'Day',
    flex: 1,
    minWidth: 90,
    cellStyle: styles.centeredCell,
    headerStyle: styles.centeredHeader,
    cellRenderer: (params: ICellRendererParams<StockData>) => (
      <CellRenderer {...params} cellType="price" />
    ),
  },
  {
    field: 'volume_30d',
    headerName: 'Vol 30D',
    flex: 1,
    minWidth: 60,
    cellStyle: styles.centeredCell,
    headerStyle: styles.centeredHeader,
    cellRenderer: (params: ICellRendererParams<StockData>) => (
      <CellRenderer {...params} cellType="volume" />
    ),
  },
  {
    field: 'sentiment',
    headerName: 'Sentiment',
    flex: 1,
    minWidth: 60,
    hide: false,
    cellStyle: styles.centeredCell,
    headerStyle: styles.centeredHeader,
    cellRenderer: (params: ICellRendererParams<StockData>) => (
      <CellRenderer {...params} cellType="sentiment" />
    ),
  },
  {
    field: 'flag',
    headerName: 'Flag',
    flex: 1,
    cellStyle: styles.flagCell,
    headerStyle: styles.flagHeader,
    cellRenderer: (params: ICellRendererParams<StockData>) => (
      <CellRenderer {...params} cellType="flag" />
    ),
    minWidth: 210,
  },
];

const StocksGrid = ({ data: propData }: StocksGridProps) => {
  const styles = useStocksGridStyles();
  const columnDefs = getColumnDefs(styles, CompanyCellRenderer);

  // Fetch real data from API
  const { data: apiData, isLoading, error } = usePortfolioStocksDetails(1);

  // Map API data to StockData format
  const stocksData = useMemo<StockData[]>(() => {
    if (propData) {
      return propData; // Use prop data if provided
    }
    if (!apiData || apiData.length === 0) {
      return [];
    }
    return mapPortfolioStocksDetailsToStockData(apiData);
  }, [apiData, propData]);

  const gridRef = useRef<AgGridReact<StockData>>(null);
  const [selectedRowsCount, setSelectedRowsCount] = useState(0);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [selectedStocks, setSelectedStocks] = useState<StockData[]>([]);

  const onSelectionChanged = () => {
    const selectedRows = gridRef.current?.api?.getSelectedRows() || [];
    setSelectedRowsCount(selectedRows.length);
  };

  const handleCompare = () => {
    const selectedRows = gridRef.current?.api?.getSelectedRows() || [];
    if (selectedRows.length < 2) {
      // You can show a toast/alert here
      return;
    }
    setSelectedStocks(selectedRows);
    setCompareModalOpen(true);
  };

  const handleCloseModal = () => {
    setCompareModalOpen(false);
    setSelectedStocks([]);
  };

  if (isLoading) {
    return (
      <CardLayout variant="grey" sx={styles.cardLayout}>
        <Box sx={styles.headerContainer}>
          <SectionHeader title="Stocks" innerHeader />
        </Box>
        <Box sx={styles.loadingContainer}>
          <LoadingFallbackComponents />
        </Box>
      </CardLayout>
    );
  }

  if (error) {
    return (
      <CardLayout variant="grey" sx={styles.cardLayout}>
        <Box sx={styles.headerContainer}>
          <SectionHeader title="Stocks" innerHeader />
        </Box>
        <Box sx={styles.errorContainer}>
          <Typography variant="body2" color="error">
            Failed to load stocks data
          </Typography>
        </Box>
      </CardLayout>
    );
  }

  return (
    <CardLayout variant="grey" sx={styles.cardLayout}>
      <Box sx={styles.headerContainer}>
        <SectionHeader
          title="Stocks"
          innerHeader
          rightComponent={
            <Button
              startIcon={
                <Icon
                  path={mdiCompareHorizontal}
                  size={1}
                  color={themeColors.textSecondary}
                />
              }
              sx={styles.compareButton}
              variant="contained"
              color="fairButton"
              size="small"
              onClick={handleCompare}
              disabled={selectedRowsCount < 2}
            >
              Compare Stocks
            </Button>
          }
        />
      </Box>
      <CommonGrid
        ref={gridRef}
        rowModelType="clientSide"
        rowData={stocksData}
        columnDefs={columnDefs}
        gridContainerStyle={styles.gridContainerStyle}
        customStyles={styles.agGridCustomStyles}
        rowSelection={{
          mode: 'multiRow',
          enableClickSelection: false,
          checkboxes: true,
          headerCheckbox: true,
        }}
        onSelectionChanged={onSelectionChanged}
        domLayout="normal"
        height={styles.gridContainerStyle.height}
      />
      {compareModalOpen && (
        <Suspense fallback={<LoadingFallbackComponents />}>
          <CompareStocksModal
            open={compareModalOpen}
            onClose={handleCloseModal}
            selectedStocks={selectedStocks}
          />
        </Suspense>
      )}
    </CardLayout>
  );
};

export default StocksGrid;

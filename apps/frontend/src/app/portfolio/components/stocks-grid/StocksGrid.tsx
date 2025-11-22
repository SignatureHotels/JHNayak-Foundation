import { useState, useRef, lazy, Suspense } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  ModuleRegistry,
  AllCommunityModule,
  ColDef,
  themeMaterial,
  colorSchemeDark,
} from 'ag-grid-community';
import { StockData } from '../../utils/types';
import { stocksData } from '../../dummy-data/stocks-data';
import { themeColors } from '../../../../theme/palette';
import { CardLayout } from '../../../../components/card-layout';
import PriceCellRenderer from './PriceCellRenderer';
import VolumeCellRenderer from './VolumeCellRenderer';
import FlagCellRenderer from './FlagCellRenderer';
import SentimentCellRenderer from './SentimentCellRenderer';
import {
  SectionHeader,
  LoadingFallbackComponents,
} from '../../../../components';
import { Box, Button, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { mdiCompareHorizontal } from '@mdi/js';

const CompareStocksModal = lazy(
  () => import('../compare-stocks/CompareStocksModal')
);

ModuleRegistry.registerModules([AllCommunityModule]);

const columnDefs: ColDef<StockData>[] = [
  {
    checkboxSelection: true,
    headerCheckboxSelection: true,
    width: 50,
    pinned: 'left',
    lockPosition: true,
    suppressMovable: true,
    cellStyle: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '8px 0',
    },
    headerStyle: {
      padding: '8px 0',
      textAlign: 'center',
    },
  },
  {
    field: 'ticker',
    headerName: 'Ticker',
    flex: 1,
    minWidth: 40,
    cellStyle: { padding: '8px 8px' },
    headerStyle: { padding: '8px 8px', textAlign: 'center' },
  },
  {
    field: 'company',
    headerName: 'Company',
    flex: 2,
    minWidth: 200,
    cellStyle: { padding: '8px 12px' },
    headerStyle: { padding: '8px 12px', textAlign: 'center' },
  },
  {
    field: 'quantity',
    headerName: 'Qty',
    flex: 1,
    minWidth: 40,
    hide: false,
    cellStyle: { padding: '8px 8px', textAlign: 'left' },
    headerStyle: { padding: '8px 8px', textAlign: 'center' },
    valueFormatter: (params) => {
      if (params.value == null) return '';
      return Number(params.value).toLocaleString('en-US');
    },
  },
  {
    field: 'lastPrice',
    headerName: 'Last',
    flex: 1,
    minWidth: 60,
    cellStyle: { padding: '8px 8px', textAlign: 'left' },
    headerStyle: { padding: '8px 8px', textAlign: 'center' },
    valueFormatter: (params) => {
      if (params.value == null) return '$0.00';
      return `$${Number(params.value).toFixed(2)}`;
    },
  },
  {
    field: 'value',
    headerName: 'Value',
    flex: 1,
    minWidth: 100,
    cellStyle: { padding: '8px 8px', textAlign: 'left' },
    headerStyle: { padding: '8px 8px', textAlign: 'center' },
    valueFormatter: (params) => {
      if (params.value == null) return '$0.00';
      return `$${Number(params.value).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    },
  },
  {
    field: 'dailyChange',
    headerName: 'Day',
    flex: 1,
    minWidth: 90,
    cellStyle: { padding: '8px 8px' },
    headerStyle: { padding: '8px 8px', textAlign: 'center' },
    cellRenderer: PriceCellRenderer,
  },
  {
    field: 'volume_30d',
    headerName: 'Vol 30D',
    flex: 1,
    minWidth: 60,
    cellStyle: { padding: '8px 8px' },
    headerStyle: { padding: '8px 8px', textAlign: 'center' },
    cellRenderer: VolumeCellRenderer,
  },
  {
    field: 'sentiment',
    headerName: 'Sentiment',
    flex: 1,
    minWidth: 60,
    hide: false,
    cellStyle: { padding: '8px 8px' },
    headerStyle: { padding: '8px 8px', textAlign: 'center' },
    cellRenderer: SentimentCellRenderer,
  },
  {
    field: 'flag',
    headerName: 'Flag',
    flex: 1,
    cellStyle: { padding: '8px 12px' },
    headerStyle: { padding: '8px 12px', textAlign: 'center' },
    cellRenderer: FlagCellRenderer,
    minWidth: 210,
  },
];

const useStocksGridStyles = () => {
  return {
    gridContainer: {
      width: '100%',
    },
  };
};

const StocksGrid = () => {
  const theme = useTheme();
  const styles = useStocksGridStyles();
 
  const myTheme = themeMaterial.withPart(colorSchemeDark).withParams({
    textColor: themeColors.white,
    headerTextColor: themeColors.white,
    backgroundColor: themeColors.grey1,
    borderWidth: 0,
    headerFontSize: parseInt(theme.typography.body2.fontSize || '14', 10),
    fontSize: parseInt(theme.typography.body1.fontSize || '16', 10),
    fontFamily: theme.typography.fontFamily,
    headerRowBorder: { width: 1, color: themeColors.grey3 },
    headerColumnBorder: { width: 1, color: themeColors.grey3 },
    rowHoverColor: themeColors.grey2,
    rowBorder: { width: 0 },
    cellHorizontalPadding: 0,
  });

  const gridRef = useRef<AgGridReact<StockData>>(null);
  const [selectedRowsCount, setSelectedRowsCount] = useState(0);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [selectedStocks, setSelectedStocks] = useState<StockData[]>([]);

  const onSelectionChanged = () => {
    const selectedRows = gridRef.current?.api.getSelectedRows() || [];
    setSelectedRowsCount(selectedRows.length);
  };

  const handleCompare = () => {
    const selectedRows = gridRef.current?.api.getSelectedRows() || [];
    if (selectedRows.length < 2) {
      // You can show a toast/alert here
      console.log('Please select at least 2 stocks to compare');
      return;
    }
    setSelectedStocks(selectedRows);
    setCompareModalOpen(true);
  };

  const handleCloseModal = () => {
    setCompareModalOpen(false);
    setSelectedStocks([]);
  };

  return (
    <CardLayout variant="grey" marginTop={3}>
      <Box mb={2}>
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
      <Box sx={styles.gridContainer}>
        <AgGridReact<StockData>
          ref={gridRef}
          rowModelType="clientSide"
          rowData={stocksData}
          columnDefs={columnDefs}
          containerStyle={{ height: 500, width: '100%' }}
          theme={myTheme}
          rowSelection="multiple"
          onSelectionChanged={onSelectionChanged}
          suppressRowClickSelection={true}
          domLayout="normal"
          rowHeight={56}
          headerHeight={48}
        />
      </Box>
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

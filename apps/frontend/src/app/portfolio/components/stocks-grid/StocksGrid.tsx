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
import CheckboxCellRenderer from './CheckboxCellRenderer';
import {
  SectionHeader,
  LoadingFallbackComponents,
} from '../../../../components';
import { Box, Button, useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import Icon from '@mdi/react';
import { mdiCompareHorizontal } from '@mdi/js';

const CompareStocksModal = lazy(
  () => import('../compare-stocks/CompareStocksModal')
);

ModuleRegistry.registerModules([AllCommunityModule]);

const getColumnDefs = (
  styles: ReturnType<typeof useStocksGridStyles>
): ColDef<StockData>[] => [
  {
    checkboxSelection: false,
    headerCheckboxSelection: false,
    headerName: '',
    width: styles.checkboxColumnWidth,
    pinned: 'left',
    lockPosition: true,
    suppressMovable: true,
    cellStyle: styles.checkboxCell,
    headerStyle: styles.checkboxHeader,
    cellRenderer: CheckboxCellRenderer,
  },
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
      return Number(params.value).toLocaleString('en-US');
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
      return `$${Number(params.value).toFixed(2)}`;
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
    cellStyle: styles.centeredCell,
    headerStyle: styles.centeredHeader,
    cellRenderer: PriceCellRenderer,
  },
  {
    field: 'volume_30d',
    headerName: 'Vol 30D',
    flex: 1,
    minWidth: 60,
    cellStyle: styles.centeredCell,
    headerStyle: styles.centeredHeader,
    cellRenderer: VolumeCellRenderer,
  },
  {
    field: 'sentiment',
    headerName: 'Sentiment',
    flex: 1,
    minWidth: 60,
    hide: false,
    cellStyle: styles.centeredCell,
    headerStyle: styles.centeredHeader,
    cellRenderer: SentimentCellRenderer,
  },
  {
    field: 'flag',
    headerName: 'Flag',
    flex: 1,
    cellStyle: styles.flagCell,
    headerStyle: styles.flagHeader,
    cellRenderer: FlagCellRenderer,
    minWidth: 210,
  },
];

const useStocksGridStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardLayout: {
      ...commonStyles.mt(3),
    },
    headerContainer: {
      ...commonStyles.mb(2),
    },
    compareButton: {
      '& .MuiSvgIcon-root': {
        color: themeColors.textSecondary,
      },
    },
    gridContainer: {
      width: '100%',
    },
    checkboxCell: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      ...commonStyles.paddingY(1),
      borderRight: 'none',
    },
    checkboxHeader: {
      ...commonStyles.paddingY(1),
      textAlign: 'center' as const,
      borderRight: 'none',
    },
    tickerCell: {
      ...commonStyles.paddingX(1),
      borderLeft: 'none',
    },
    tickerHeader: {
      ...commonStyles.paddingX(1),
      textAlign: 'center' as const,
      borderLeft: 'none',
    },
    companyCell: {
      ...commonStyles.paddingX(1.5),
    },
    companyHeader: {
      ...commonStyles.paddingX(1.5),
      textAlign: 'center' as const,
    },
    numericCell: {
      ...commonStyles.paddingX(1),
      textAlign: 'left' as const,
    },
    numericHeader: {
      ...commonStyles.paddingX(1),
      textAlign: 'center' as const,
    },
    centeredCell: {
      ...commonStyles.paddingX(1),
    },
    centeredHeader: {
      ...commonStyles.paddingX(1),
      textAlign: 'center' as const,
    },
    flagCell: {
      ...commonStyles.paddingX(1.5),
    },
    flagHeader: {
      ...commonStyles.paddingX(1.5),
      textAlign: 'center' as const,
    },
    gridContainerStyle: {
      height: theme.spacing(62.5), // 500px = 62.5 * 8px
      width: '100%',
    },
    checkboxColumnWidth: (() => {
      const spacingValue = theme.spacing(6.25); // 50px = 6.25 * 8px
      return typeof spacingValue === 'string'
        ? parseInt(spacingValue, 10)
        : spacingValue;
    })(),
  };
};

const StocksGrid = () => {
  const theme = useTheme();
  const styles = useStocksGridStyles();
  const columnDefs = getColumnDefs(styles);

  const headerFontSize =
    typeof theme.typography.body2.fontSize === 'string'
      ? parseInt(theme.typography.body2.fontSize, 10)
      : 14;
  const bodyFontSize =
    typeof theme.typography.body1.fontSize === 'string'
      ? parseInt(theme.typography.body1.fontSize, 10)
      : 16;

  const myTheme = themeMaterial.withPart(colorSchemeDark).withParams({
    textColor: themeColors.white,
    headerTextColor: themeColors.white,
    backgroundColor: themeColors.grey1,
    borderWidth: 0,
    headerFontSize: headerFontSize,
    fontSize: bodyFontSize,
    fontFamily: theme.typography.fontFamily || 'Golos Text, sans-serif',
    headerRowBorder: { width: 1, color: alpha(themeColors.white, 0.1) },
    headerColumnBorder: { width: 1, color: alpha(themeColors.white, 0.1) },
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
      <Box sx={styles.gridContainer}>
        <style>{`
          .ag-theme-material .ag-pinned-left-cols-container .ag-header-cell:first-child,
          .ag-theme-material .ag-pinned-left-cols-container .ag-cell:first-child {
            border-right: none !important;
          }
          .ag-theme-material .ag-center-cols-container .ag-header-cell:first-child,
          .ag-theme-material .ag-center-cols-container .ag-cell:first-child {
            border-left: none !important;
          }
        `}</style>
        <AgGridReact<StockData>
          ref={gridRef}
          rowModelType="clientSide"
          rowData={stocksData}
          columnDefs={columnDefs}
          containerStyle={styles.gridContainerStyle}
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

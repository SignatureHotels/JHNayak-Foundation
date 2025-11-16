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
import { SectionHeader } from '../../../../components';
import { Box, Button } from '@mui/material';
import Icon from '@mdi/react';
import { mdiCompareHorizontal } from '@mdi/js';

ModuleRegistry.registerModules([AllCommunityModule]);

const columnDefs: ColDef<StockData>[] = [
  {
    field: 'ticker',
    headerName: 'Ticker',
    flex: 1,
    minWidth: 80,
  },
  {
    field: 'company',
    headerName: 'Company',
    flex: 1,
    minWidth: 120,
  },
  {
    field: 'quantity',
    headerName: 'Quantity',
    flex: 1,
    minWidth: 90,
    hide: false,
  },
  {
    field: 'lastPrice',
    headerName: 'Last Price',
    flex: 1,
    minWidth: 100,
  },
  {
    field: 'value',
    headerName: 'Value',
    flex: 1,
    minWidth: 100,
  },
  {
    field: 'dailyChange',
    headerName: 'Daily Change',
    flex: 1,
    minWidth: 120,
    cellRenderer: PriceCellRenderer,
  },
  {
    field: 'volume_30d',
    headerName: 'Volume 30D',
    flex: 1,
    minWidth: 100,
    cellRenderer: VolumeCellRenderer,
  },
  {
    field: 'sentiment',
    headerName: 'Sentiment',
    flex: 1,
    minWidth: 100,
    hide: false,
  },
  {
    field: 'flag',
    headerName: 'Flag',
    flex: 1,
    cellRenderer: FlagCellRenderer,
    minWidth: 200,
  },
];

const myTheme = themeMaterial.withPart(colorSchemeDark).withParams({
  textColor: themeColors.white,
  headerTextColor: themeColors.white,
  backgroundColor: themeColors.grey1,
  borderWidth: 0,
  headerFontSize: 14,
  fontSize: 16,
  fontFamily: 'Golos Text, sans-serif',
  headerRowBorder: { width: 1, color: themeColors.grey3 },
  headerColumnBorder: { width: 1, color: themeColors.grey3 },
  rowHoverColor: themeColors.grey2,
});

const StocksGrid = () => {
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
            >
              Compare
            </Button>
          }
        />
      </Box>
      <Box sx={{ width: '100%', overflowX: 'auto' }}>
        <AgGridReact<StockData>
          rowModelType="clientSide"
          rowData={stocksData}
          columnDefs={columnDefs}
          containerStyle={{ height: 500, width: '100%', minWidth: 800 }}
          theme={myTheme}
          suppressHorizontalScroll={false}
        />
      </Box>
    </CardLayout>
  );
};

export default StocksGrid;

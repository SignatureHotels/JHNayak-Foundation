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
import { mdiCompare, mdiCompareHorizontal } from '@mdi/js';

ModuleRegistry.registerModules([AllCommunityModule]);

const columnDefs: ColDef<StockData>[] = [
  {
    field: 'ticker',
    headerName: 'Ticker',
    flex: 1,
    minWidth: 100,
  },
  {
    field: 'company',
    headerName: 'Company',
    flex: 1,
    minWidth: 100,
  },
  {
    field: 'quantity',
    headerName: 'Quantity',
    flex: 1,
    minWidth: 100,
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
    minWidth: 100,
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
  },
  {
    field: 'flag',
    headerName: 'Flag',
    flex: 1,
    cellRenderer: FlagCellRenderer,
    minWidth: 230,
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
      <AgGridReact<StockData>
        rowModelType="clientSide"
        rowData={stocksData}
        columnDefs={columnDefs}
        containerStyle={{ height: 500, width: '100%' }}
        theme={myTheme}
      />
    </CardLayout>
  );
};

export default StocksGrid;

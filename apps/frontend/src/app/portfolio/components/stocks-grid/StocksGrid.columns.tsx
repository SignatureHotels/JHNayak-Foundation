import { Typography } from '@mui/material';
import { ColDef, ICellRendererParams } from 'ag-grid-community';
import { useNavigate } from 'react-router';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import {
  formatCurrency,
  getPriceDisplayDecimals,
  resolveDayChangePctWithYfinanceFallback,
  resolvePriceWithYfinanceFallback,
} from '../../../../utils';
import { resolveFmpListingTicker } from '../../utils/equityMarketSession';
import { useStocksGridStyles } from './StocksGrid.styles';
import { CellRenderer } from './';
import EditableQuantityCell from './EditableQuantityCell';

type GridLastPriceContext = {
  gridLiveLastPriceByTicker?: Record<string, number>;
};

const getGridRowLastUnitPrice = (
  row: PortfolioStocksDetails,
  context?: GridLastPriceContext | null
): number | null => {
  const tickerKey = resolveFmpListingTicker(row);
  const live =
    tickerKey && context?.gridLiveLastPriceByTicker
      ? context.gridLiveLastPriceByTicker[tickerKey]
      : undefined;
  const fallback = resolvePriceWithYfinanceFallback(
    row.last_price_local_curr ?? row.last_price_usd,
    row.yfinance_closing_price
  );
  const liveUnit = Number(live);
  const unit =
    live !== undefined && Number.isFinite(liveUnit) && liveUnit > 0
      ? liveUnit
      : fallback;
  if (unit == null || !Number.isFinite(Number(unit))) return null;
  return Number(unit);
};

const CompanyCellRenderer = (
  params: ICellRendererParams<PortfolioStocksDetails>
) => {
  const navigate = useNavigate();
  const styles = useStocksGridStyles();

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const ticker = params.data?.canonical_ticker || params.data?.ticker;
    if (ticker) {
      navigate(`/stock-analysis/insights?ticker=${encodeURIComponent(ticker)}`);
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

export const getColumnDefs = (
  styles: ReturnType<typeof useStocksGridStyles>,
  viewMode: 'market' | 'portfolio',
  isAdmin: boolean
): ColDef<PortfolioStocksDetails>[] => {
  const cols: ColDef<PortfolioStocksDetails>[] = [
    {
      field: 'canonical_ticker',
      headerName: 'Ticker',
      initialFlex: 1,
      minWidth: 40,
      cellStyle: styles.tickerCell,
      headerStyle: styles.tickerHeader,
      valueGetter: (params) =>
        params.data?.canonical_ticker || params.data?.ticker || '',
    },
    {
      field: 'country_name_display',
      headerName: 'Country',
      initialFlex: 1,
      minWidth: 100,
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
    },
    {
      field: 'company_name',
      headerName: 'Company',
      initialFlex: 2,
      minWidth: 200,
      cellStyle: styles.companyCell,
      headerStyle: styles.companyHeader,
      cellRenderer: CompanyCellRenderer,
    },
    {
      field: 'quantity',
      headerName: 'Qty',
      initialFlex: 1,
      minWidth: 40,
      cellStyle: styles.numericCell,
      headerStyle: styles.numericHeader,
      cellRenderer: EditableQuantityCell,
    },
    {
      field: 'last_price_usd',
      headerName: 'Last',
      initialFlex: 1,
      minWidth: 60,
      cellStyle: styles.numericCell,
      headerStyle: styles.numericHeader,
      valueFormatter: (params) => {
        if (!params.data) return '';
        const row = params.data as PortfolioStocksDetails;
        const unit = getGridRowLastUnitPrice(
          row,
          params.context as GridLastPriceContext | undefined
        );
        if (unit == null) return '';
        return formatCurrency(
          unit,
          getPriceDisplayDecimals(unit),
          row.local_currency || 'USD'
        );
      },
    },
    {
      colId: 'position_value_local',
      headerName: 'Value',
      initialFlex: 1,
      minWidth: 100,
      cellStyle: styles.numericCell,
      headerStyle: styles.numericHeader,
      valueGetter: (params) => {
        const row = params.data as PortfolioStocksDetails | undefined;
        if (!row) return null;
        const unit = getGridRowLastUnitPrice(
          row,
          params.context as GridLastPriceContext | undefined
        );
        if (unit == null) return null;
        return (Number(row.quantity) || 0) * unit;
      },
      valueFormatter: (params) => {
        if (!params.data) return '';
        const row = params.data as PortfolioStocksDetails;
        const unit = getGridRowLastUnitPrice(
          row,
          params.context as GridLastPriceContext | undefined
        );
        if (unit == null) return '';
        const qty = Number(row.quantity) || 0;
        return formatCurrency(qty * unit, 2, row.local_currency || 'USD');
      },
    },
    {
      field: 'day_price_change_pct',
      headerName: 'Day',
      initialFlex: 1,
      minWidth: 90,
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
      valueGetter: (params) => {
        const row = params.data as PortfolioStocksDetails | undefined;
        if (!row) return 0;
        return resolveDayChangePctWithYfinanceFallback(
          row.day_price_change_pct,
          row.yfinance_close_price_change_pct,
          row.last_price_local_curr ?? row.last_price_usd,
          row.yfinance_closing_price
        );
      },
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="price" />
      ),
    },
    {
      field: 'volume_30d',
      headerName: 'Vol 30D',
      initialFlex: 1,
      minWidth: 60,
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="volume" />
      ),
    },
    {
      field: 'sentiment_score',
      headerName: 'Sentiment',
      initialFlex: 1,
      minWidth: 60,
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="sentiment" />
      ),
    },
    {
      field: 'flag_type',
      headerName: 'Flag',
      initialFlex: 1,
      cellStyle: styles.flagCell,
      headerStyle: styles.flagHeader,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="flag" />
      ),
      minWidth: 150,
    },
    {
      field: 'priority',
      headerName: 'Priority',
      initialWidth: 100,
      minWidth: 100,
      maxWidth: 120,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="priority" viewMode={viewMode} />
      ),
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
    },
  ];

  if (isAdmin) {
    cols.push({
      colId: 'action',
      headerName: 'Action',
      initialFlex: 1,
      minWidth: 100,
      sortable: false,
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="action" viewMode={viewMode} />
      ),
    });
  }

  return cols;
};

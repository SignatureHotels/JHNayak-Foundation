import { useState, useRef, lazy, Suspense, useMemo, useEffect } from 'react';
import { ColDef, ICellRendererParams } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import { useNavigate } from 'react-router';
import { themeColors } from '../../../../theme/palette';
import { CardLayout } from '../../../../components/card-layout';
import { formatCurrency } from '../../../../utils';
import { CellRenderer } from './';
import EditableQuantityCell from './EditableQuantityCell';
import FilterStocks from './FilterStocks';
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
import { useHistoricalPriceEod } from '../../../../api-hooks/insights/useHistoricalPriceEod';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import { StockData, FilterOptions } from '../../utils/types';

interface StocksGridProps {
  data?: PortfolioStocksDetails[];
}

const CompareStocksModal = lazy(
  () => import('../compare-stocks/CompareStocksModal')
);

// Company cell renderer component using API types directly
const CompanyCellRenderer = (
  params: ICellRendererParams<PortfolioStocksDetails>
) => {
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
    ICellRendererParams<PortfolioStocksDetails>
  >
): ColDef<PortfolioStocksDetails>[] => [
    {
      field: 'ticker',
      headerName: 'Ticker',
      flex: 1,
      minWidth: 40,
      cellStyle: styles.tickerCell,
      headerStyle: styles.tickerHeader,
    },
    {
      field: 'company_name',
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
      cellRenderer: EditableQuantityCell,
      editable: false, // We handle editing through the custom cell renderer
    },
    {
      field: 'last_price_usd',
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
      field: 'value_usd',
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
      field: 'day_price_change_pct',
      headerName: 'Day',
      flex: 1,
      minWidth: 90,
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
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
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="volume" />
      ),
    },
    {
      field: 'sentiment_score',
      headerName: 'Sentiment',
      flex: 1,
      minWidth: 60,
      hide: false,
      cellStyle: styles.centeredCell,
      headerStyle: styles.centeredHeader,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="sentiment" />
      ),
    },
    {
      field: 'flag_type',
      headerName: 'Flag',
      flex: 1,
      cellStyle: styles.flagCell,
      headerStyle: styles.flagHeader,
      cellRenderer: (params: ICellRendererParams<PortfolioStocksDetails>) => (
        <CellRenderer {...params} cellType="flag" />
      ),
      minWidth: 210,
    },
  ];

const StocksGrid = ({ data: propData }: StocksGridProps) => {
  const styles = useStocksGridStyles();
  const columnDefs = getColumnDefs(styles, CompanyCellRenderer);

  // Fetch real data from API using API types directly
  // Disable internal fetch if propData is provided to prevent double-fetching and flickering
  const {
    data: apiData,
    isLoading: apiLoading,
    error,
  } = usePortfolioStocksDetails(1, { enabled: !propData });

  // Only use isLoading if we are actually fetching
  const isLoading = !propData && apiLoading;

  // Filter state - will be used for filtering functionality
  const [filters, setFilters] = useState<FilterOptions>({
    sectors: [],
    sentiments: [],
    marketCaps: [],
  });

  // Helper function to convert sentiment_score to sentiment category
  const getSentimentCategory = (
    sentimentScore?: number | null,
    sentimentLabel?: string | null
  ): 'Bullish' | 'Neutral' | 'Bearish' => {
    // First try to use sentiment_label if available
    if (sentimentLabel) {
      const lower = sentimentLabel.toLowerCase();
      if (lower.includes('bullish') || lower.includes('positive')) {
        return 'Bullish';
      }
      if (lower.includes('bearish') || lower.includes('negative')) {
        return 'Bearish';
      }
    }

    // Fall back to sentiment_score
    if (sentimentScore === null || sentimentScore === undefined) {
      return 'Neutral';
    }

    if (sentimentScore > 0.1) {
      return 'Bullish';
    } else if (sentimentScore < -0.1) {
      return 'Bearish';
    }
    return 'Neutral';
  };

  // Deduplicate stocks by ticker and use API data directly
  // Always sort by stock_id in ascending order
  const baseStocksData = useMemo<PortfolioStocksDetails[]>(() => {
    let data: PortfolioStocksDetails[] = [];

    if (propData) {
      data = propData; // Use prop data if provided
    } else if (apiData && Array.isArray(apiData) && apiData.length > 0) {
      // Deduplicate by stock_id - use a Map to keep only the first occurrence
      const uniqueStocksMap = new Map<number, PortfolioStocksDetails>();
      apiData.forEach((item) => {
        const stockId = item.stock_id;
        // Check for null or undefined explicitly, allowing 0
        if (stockId != null && !uniqueStocksMap.has(stockId)) {
          uniqueStocksMap.set(stockId, item);
        }
      });
      data = Array.from(uniqueStocksMap.values());
    }

    // Sort by stock_id in ascending order
    return data.sort((a, b) => {
      const stockIdA = a.stock_id ?? 0;
      const stockIdB = b.stock_id ?? 0;
      return stockIdA - stockIdB;
    });
  }, [apiData, propData]);

  // Extract all unique tickers for EOD data fetching
  const allTickers = useMemo(() => {
    return Array.from(new Set(baseStocksData.map(s => s.ticker || '').filter(Boolean)));
  }, [baseStocksData]);

  // Fetch EOD data for all tickers to get consistent "Day Change%" with StockInsightsLeftCard
  const { data: eodDataMap = {} } = useHistoricalPriceEod(
    allTickers,
    7, // Fetch last 7 days to ensure we get the latest close
    allTickers.length > 0
  );

  // Apply filters to stocks data and maintain stock_id ascending order
  // Also merge in the latest EOD data for price change consistency
  const stocksData = useMemo<PortfolioStocksDetails[]>(() => {
    if (!baseStocksData || baseStocksData.length === 0) {
      return [];
    }

    // Merge EOD data into the base data
    const mergedData = baseStocksData.map(stock => {
      const ticker = stock.ticker;
      if (!ticker || !eodDataMap[ticker] || eodDataMap[ticker].length === 0) {
        return stock;
      }

      // Get latest EOD record
      const eodRecords = eodDataMap[ticker];
      const latestEod = [...eodRecords].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )[0];

      if (!latestEod || typeof latestEod.changePercent !== 'number') {
        return stock;
      }

      // Override day_price_change_pct with EOD data if meaningful
      // logic mirrors StockInsightsLeftCard: use EOD unless 0 and fallback is non-zero
      const eodChangePct = latestEod.changePercent;
      const fallbackChangePct = stock.day_price_change_pct || 0;

      const displayChangePct = (eodChangePct !== 0 || fallbackChangePct === 0)
        ? eodChangePct
        : fallbackChangePct;

      return {
        ...stock,
        day_price_change_pct: displayChangePct
      };
    });

    // If no filters are selected, use the merged data
    const hasActiveFilters =
      filters.sectors.length > 0 ||
      filters.sentiments.length > 0 ||
      filters.marketCaps.length > 0;

    const filteredData = !hasActiveFilters
      ? mergedData
      : mergedData.filter((stock) => {
        // Filter by sector
        if (filters.sectors.length > 0) {
          const stockSector = stock.sector;
          if (!stockSector || !filters.sectors.includes(stockSector)) {
            return false;
          }
        }

        // Filter by sentiment
        if (filters.sentiments.length > 0) {
          const sentimentCategory = getSentimentCategory(
            stock.sentiment_score,
            stock.sentiment_label || undefined
          );
          if (!filters.sentiments.includes(sentimentCategory)) {
            return false;
          }
        }

        return true;
      });

    // Ensure filtered data is still sorted by stock_id in ascending order
    const sortedDetails = [...filteredData].sort((a, b) => {
      const stockIdA = a.stock_id ?? 0;
      const stockIdB = b.stock_id ?? 0;
      return stockIdA - stockIdB;
    });

    // Custom requirement: Swap positions of '0853.HK' (typically 1st) and '9618.HK' (typically 3rd)
    const microportIndex = sortedDetails.findIndex((s) => s.ticker === '0853.HK');
    const jdIndex = sortedDetails.findIndex((s) => s.ticker === '9618.HK');

    if (microportIndex !== -1 && jdIndex !== -1) {
      const temp = sortedDetails[microportIndex];
      sortedDetails[microportIndex] = sortedDetails[jdIndex];
      sortedDetails[jdIndex] = temp;
    }

    return sortedDetails;
  }, [baseStocksData, filters, eodDataMap]);

  // Extract available sectors from data
  const availableSectors = useMemo(() => {
    if (!baseStocksData) return [];

    const sectors = new Set<string>();
    baseStocksData.forEach(stock => {
      if (stock.sector) {
        sectors.add(stock.sector);
      }
    });

    return Array.from(sectors).sort();
  }, [baseStocksData]);

  const gridRef = useRef<AgGridReact<PortfolioStocksDetails>>(null);
  const [selectedRowsCount, setSelectedRowsCount] = useState(0);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [selectedStocks, setSelectedStocks] = useState<
    PortfolioStocksDetails[]
  >([]);

  // Clear grid selections and refresh when filters are reset
  useEffect(() => {
    const hasActiveFilters =
      filters.sectors.length > 0 ||
      filters.sentiments.length > 0 ||
      filters.marketCaps.length > 0;

    // If filters are cleared (reset), clear grid selections and scroll to top
    if (!hasActiveFilters && gridRef.current?.api) {
      gridRef.current.api.deselectAll();
      gridRef.current.api.ensureIndexVisible(0, 'top');
    }
  }, [filters]);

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
            <Box sx={styles.headerActions}>
              <FilterStocks
                onFilterChange={setFilters}
                availableSectors={availableSectors}
              />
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
            </Box>
          }
        />
      </Box>
      <CommonGrid
        ref={gridRef}
        rowModelType="clientSide"
        rowData={stocksData}
        columnDefs={columnDefs}
        gridContainerStyle={{ width: '100%' }}
        customStyles={styles.agGridCustomStyles}
        rowSelection={{
          mode: 'multiRow',
          enableClickSelection: false,
          checkboxes: true,
          headerCheckbox: true,
        }}
        onSelectionChanged={onSelectionChanged}
        domLayout="autoHeight"
      />
      {compareModalOpen && selectedStocks.length > 0 && (
        <Suspense fallback={<LoadingFallbackComponents />}>
          <CompareStocksModal
            open={compareModalOpen}
            onClose={handleCloseModal}
            selectedStocks={selectedStocks.map(
              (stock): StockData => ({
                ticker: stock.ticker || '',
                company: stock.company_name || '',
                quantity: stock.quantity || 0,
                lastPrice: stock.last_price_usd || 0,
                value: stock.value_usd || 0,
                dailyChange: stock.day_price_change_pct || 0,
                volume_30d: 'Low' as const, // Volume level not needed for comparison
                sentiment: stock.sentiment_score || 0,
                flag: stock.flag_type || '',
              })
            )}
          />
        </Suspense>
      )}
    </CardLayout>
  );
};

export default StocksGrid;

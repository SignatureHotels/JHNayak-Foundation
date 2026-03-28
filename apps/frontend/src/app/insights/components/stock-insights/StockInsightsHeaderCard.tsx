import { Box } from '@mui/material';
import { StockInsightsLeftCard, StockInsightsRightCard } from './';
import { useStockInsightsHeaderCardStyles } from './StockInsights.styles';
import { PortfolioStocksDetails, StocksDetails } from '@ef-workspace/shared-utility';

interface StockInsightsHeaderCardProps {
  stockId: number;
  ticker?: string;
  stockData?: PortfolioStocksDetails | StocksDetails | null;
}

const StockInsightsHeaderCard = ({ stockId, ticker, stockData }: StockInsightsHeaderCardProps) => {
  const styles = useStockInsightsHeaderCardStyles();

  return (
    <Box sx={styles.headerCard}>
      <StockInsightsLeftCard stockId={stockId} ticker={ticker} stockData={stockData} />
      <StockInsightsRightCard stockId={stockId} ticker={ticker} stockData={stockData} />
    </Box>
  );
};

export default StockInsightsHeaderCard;


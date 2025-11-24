import { Box } from '@mui/material';
import { StockInsightsLeftCard, StockInsightsRightCard } from './';
import { useStockInsightsHeaderCardStyles } from './StockInsights.styles';

const StockInsightsHeaderCard = () => {
  const styles = useStockInsightsHeaderCardStyles();

  return (
    <Box sx={styles.headerCard}>
      <StockInsightsLeftCard />
      <StockInsightsRightCard />
    </Box>
  );
};

export default StockInsightsHeaderCard;


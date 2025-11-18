import { Box, useTheme } from '@mui/material';
import {
  ComponentColors,
  LayoutConfig,
} from '../../utils/constants';
import StockInsightsLeftCard from './StockInsightsLeftCard';
import StockInsightsRightCard from './StockInsightsRightCard';

const useStockInsightsHeaderCardStyles = () => {
  const theme = useTheme();

  return {
    headerCard: {
      display: 'flex',
      flexDirection: 'row',
      width: '100%',
      height: LayoutConfig.STOCK_INSIGHTS.HEADER_CARD_HEIGHT,
      gap: theme.spacing(2),
      borderRadius: theme.spacing(1.5),
      padding: theme.spacing(2),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      boxSizing: 'border-box',
    },
  };
};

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


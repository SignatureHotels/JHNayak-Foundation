import { Box, useTheme } from '@mui/material';
import {
  COMPONENT_COLORS,
  LayoutConfig,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import StockInsightsLeftCard from './StockInsightsLeftCard';
import StockInsightsRightCard from './StockInsightsRightCard';

const useStockInsightsHeaderCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerCard: {
      ...commonStyles.flexRowGap(2),
      width: '100%',
      height: LayoutConfig.STOCK_INSIGHTS.HEADER_CARD_HEIGHT,
      ...commonStyles.borderRadius(1.5),
      ...commonStyles.padding(2),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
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


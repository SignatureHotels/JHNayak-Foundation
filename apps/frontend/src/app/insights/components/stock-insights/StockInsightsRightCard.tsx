import { Box, Typography, useTheme } from '@mui/material';
import {
  ComponentColors,
  ComponentLabels,
  LayoutConfig,
  FontSizes,
  FontWeights,
} from '../../utils/constants';

const useStockInsightsRightCardStyles = () => {
  const theme = useTheme();

  return {
    rightCard: {
      display: 'flex',
      flexDirection: 'column',
      flex: LayoutConfig.STOCK_INSIGHTS.RIGHT_CARD_FLEX,
      minWidth: 0,
      justifyContent: 'flex-start',
      alignItems: 'flex-end',
    },
    currencySection: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(0.2),
      alignItems: 'flex-end',
      width: '100%',
    },
    currencyRow: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    currencyLabel: {
      color: theme.palette.whiteText.main,
      fontSize: FontSizes.CURRENCY_LABEL,
      fontWeight: FontWeights.REGULAR,
    },
    currencyValue: {
      color: theme.palette.whiteText.main,
      fontSize: FontSizes.CURRENCY_VALUE,
      fontWeight: FontWeights.REGULAR,
    },
    currencyValueRed: {
      color: ComponentColors.PRICE_RED,
      fontSize: FontSizes.CURRENCY_VALUE,
      fontWeight: FontWeights.REGULAR,
    },
  };
};

const StockInsightsRightCard = () => {
  const styles = useStockInsightsRightCardStyles();

  return (
    <Box sx={styles.rightCard}>
      <Box sx={styles.currencySection}>
        <Box sx={styles.currencyRow}>
          <Typography sx={styles.currencyLabel}>
            {ComponentLabels.CURRENCY_HKD}
          </Typography>
          <Typography sx={styles.currencyValueRed}>$129</Typography>
        </Box>
        <Box sx={styles.currencyRow}>
          <Typography sx={styles.currencyLabel}>
            {ComponentLabels.CURRENCY_USD}
          </Typography>
          <Typography sx={styles.currencyValue}>$160</Typography>
        </Box>
        <Box sx={styles.currencyRow}>
          <Typography sx={styles.currencyLabel}>
            {ComponentLabels.CURRENCY_USD}
          </Typography>
          <Typography sx={styles.currencyValue}>$109</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default StockInsightsRightCard;

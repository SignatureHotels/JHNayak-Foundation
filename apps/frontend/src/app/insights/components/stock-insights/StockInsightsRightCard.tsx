import { Box, Typography, useTheme } from '@mui/material';
import {
  COMPONENT_LABELS,
  LayoutConfig,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { formatCurrency } from '../../../../utils';

const useStockInsightsRightCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    rightCard: {
      ...commonStyles.flexColumnGap(0),
      flex: LayoutConfig.STOCK_INSIGHTS.RIGHT_CARD_FLEX,
      minWidth: 0,
      justifyContent: 'flex-start',
      ...commonStyles.flexAlignEnd,
    },
    currencySection: {
      ...commonStyles.flexColumnGap(0.2),
      ...commonStyles.flexAlignEnd,
      width: '100%',
    },
    currencyRow: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    currencyLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
    },
    currencyValue: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
    },
    currencyValueRed: {
      color: themeColors.red,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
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
            {COMPONENT_LABELS.CURRENCY_HKD}
          </Typography>
          <Typography sx={styles.currencyValueRed}>{formatCurrency(129)}</Typography>
        </Box>
        <Box sx={styles.currencyRow}>
          <Typography sx={styles.currencyLabel}>
            {COMPONENT_LABELS.CURRENCY_USD}
          </Typography>
          <Typography sx={styles.currencyValue}>{formatCurrency(160)}</Typography>
        </Box>
        <Box sx={styles.currencyRow}>
          <Typography sx={styles.currencyLabel}>
            {COMPONENT_LABELS.CURRENCY_USD}
          </Typography>
          <Typography sx={styles.currencyValue}>{formatCurrency(109)}</Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default StockInsightsRightCard;

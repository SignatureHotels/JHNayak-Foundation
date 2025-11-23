import { Box, Typography, useTheme, alpha } from '@mui/material';
import {
  COMPONENT_LABELS,
  LayoutConfig,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { formatAmount, formatPercentageChange, formatNumber } from '../../../../utils';

const useStockInsightsLeftCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    leftCard: {
      ...commonStyles.flexColumnGap(0),
      flex: LayoutConfig.STOCK_INSIGHTS.LEFT_CARD_FLEX,
      minWidth: 0,
      position: 'relative',
      justifyContent: 'flex-start',
    },
    headerLeft: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap',
    },
    companyName: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize || '16px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      lineHeight: 1.4,
    },
    overlayLabel: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.4,
    },
    priceSection: {
      ...commonStyles.flexRowGap(1.5),
      alignItems: 'baseline',
      ...commonStyles.mb(0.5),
    },
    mainPrice: {
      color: themeColors.green,
      fontSize: theme.typography.h1.fontSize || '28px',
      fontWeight: theme.typography.h1.fontWeight || 600,
      lineHeight: 1.2,
      ...commonStyles.mt(2),
    },
    priceChanges: {
      ...commonStyles.flexColumnGap(0.25),
      ...commonStyles.flexAlignStart,
      justifyContent: 'flex-start',
      lineHeight: 1.4,
    },
    priceChange: {
      color: themeColors.green,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
    },
    alertSection: {
      ...commonStyles.flexRowGap(0.2),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap',
      ...commonStyles.mt(1),
    },
    alertText: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1,
    },
    alertHighlight: {
      color: themeColors.red,
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1,
    },
  };
};

const StockInsightsLeftCard = () => {
  const styles = useStockInsightsLeftCardStyles();

  return (
    <Box sx={styles.leftCard}>
      <Box sx={styles.headerLeft}>
        <Typography sx={styles.companyName}>
          Microport Scientific Corporation
        </Typography>
        <Typography sx={styles.overlayLabel}>
          {COMPONENT_LABELS.PRICE_VOLATILITY_OVERLAY}
        </Typography>
      </Box>

      <Box sx={styles.priceSection}>
        <Typography sx={styles.mainPrice}>HKD {formatAmount(160, 0)}</Typography>
        <Box sx={styles.priceChanges}>
          <Typography sx={styles.priceChange}>+{formatNumber(2.24, 2)}</Typography>
          <Typography sx={styles.priceChange}>{formatPercentageChange(0.26)}</Typography>
        </Box>
      </Box>

      <Box sx={styles.alertSection}>
        <Typography sx={styles.alertText}>{COMPONENT_LABELS.ALERT}</Typography>
        <Typography sx={styles.alertHighlight}>
          {COMPONENT_LABELS.VOLATILITY_SPIKE}
        </Typography>
        <Typography sx={styles.alertText}>| 19:59 04/26 EDT</Typography>
      </Box>
    </Box>
  );
};

export default StockInsightsLeftCard;


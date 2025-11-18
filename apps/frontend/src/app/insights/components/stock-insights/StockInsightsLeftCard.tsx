import { Box, Typography, useTheme } from '@mui/material';
import {
  ComponentColors,
  ComponentLabels,
  LayoutConfig,
  FontSizes,
  FontWeights,
} from '../../utils/constants';

const useStockInsightsLeftCardStyles = () => {
  const theme = useTheme();

  return {
    leftCard: {
      display: 'flex',
      flexDirection: 'column',
      flex: LayoutConfig.STOCK_INSIGHTS.LEFT_CARD_FLEX,
      minWidth: 0,
      position: 'relative',
      justifyContent: 'flex-start',
    },
    headerLeft: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(0),
      flexWrap: 'wrap',
    },
    companyName: {
      color: theme.palette.whiteText.main,
      fontSize: FontSizes.COMPANY_NAME,
      fontWeight: FontWeights.MEDIUM,
      lineHeight: 1.4,
    },
    overlayLabel: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: FontSizes.OVERLAY_LABEL,
      fontWeight: FontWeights.REGULAR,
      lineHeight: 1.4,
    },
    priceSection: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: theme.spacing(1.5),
      marginBottom: theme.spacing(0.5),
    },
    mainPrice: {
      color: ComponentColors.PRICE_GREEN,
      fontSize: FontSizes.MAIN_PRICE,
      fontWeight: FontWeights.SEMIBOLD,
      lineHeight: 1.2,
      marginTop: 2,
    },
    priceChanges: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2px',
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
      lineHeight: 1.4,
    },
    priceChange: {
      color: ComponentColors.PRICE_GREEN,
      fontSize: FontSizes.PRICE_CHANGE,
      fontWeight: FontWeights.REGULAR,
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
    },
    alertSection: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(0.2),
      flexWrap: 'wrap',
      marginTop: theme.spacing(1),
    },
    alertText: {
      color: theme.palette.whiteText.main,
      fontSize: FontSizes.ALERT_TEXT,
      fontWeight: FontWeights.REGULAR,
      lineHeight: 1,
    },
    alertHighlight: {
      color: ComponentColors.PRICE_RED,
      fontSize: FontSizes.ALERT_TEXT,
      fontWeight: FontWeights.REGULAR,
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
          {ComponentLabels.PRICE_VOLATILITY_OVERLAY}
        </Typography>
      </Box>

      <Box sx={styles.priceSection}>
        <Typography sx={styles.mainPrice}>HKD 160</Typography>
        <Box sx={styles.priceChanges}>
          <Typography sx={styles.priceChange}>+2.24</Typography>
          <Typography sx={styles.priceChange}>+0.26%</Typography>
        </Box>
      </Box>

      <Box sx={styles.alertSection}>
        <Typography sx={styles.alertText}>{ComponentLabels.ALERT}</Typography>
        <Typography sx={styles.alertHighlight}>
          {ComponentLabels.VOLATILITY_SPIKE}
        </Typography>
        <Typography sx={styles.alertText}>| 19:59 04/26 EDT</Typography>
      </Box>
    </Box>
  );
};

export default StockInsightsLeftCard;


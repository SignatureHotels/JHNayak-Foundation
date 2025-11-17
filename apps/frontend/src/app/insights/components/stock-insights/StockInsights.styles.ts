import { useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import {
  ComponentColors,
  LayoutConfig,
  FontSizes,
  FontWeights,
} from '../../utils/constants';

export const useStockInsightsStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column', // Flow: Vertical
      width: '100%', // Fill width
      maxWidth: LayoutConfig.STOCK_INSIGHTS.MAX_WIDTH,
      minHeight: LayoutConfig.STOCK_INSIGHTS.MIN_HEIGHT,
      gap: LayoutConfig.STOCK_INSIGHTS.GAP,
      backgroundColor: ComponentColors.BG_GREY1,
      borderRadius: theme.spacing(1.5),
      padding: theme.spacing(3),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      boxSizing: 'border-box',
    },
    headerCard: {
      display: 'flex',
      flexDirection: 'row', // Horizontal layout for left and right cards
      width: '100%',
      height: LayoutConfig.STOCK_INSIGHTS.HEADER_CARD_HEIGHT,
      gap: theme.spacing(2), // Gap between left and right cards
      //backgroundColor: ComponentColors.BG_GREY1,
      borderRadius: theme.spacing(1.5),
      padding: theme.spacing(2),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      boxSizing: 'border-box',
    },
    leftCard: {
      display: 'flex',
      flexDirection: 'column',
      flex: LayoutConfig.STOCK_INSIGHTS.LEFT_CARD_FLEX,
      minWidth: 0,
      position: 'relative',
      justifyContent: 'flex-start',
    },
    rightCard: {
      display: 'flex',
      flexDirection: 'column',
      flex: LayoutConfig.STOCK_INSIGHTS.RIGHT_CARD_FLEX,
      minWidth: 0,
      justifyContent: 'flex-start',
      alignItems: 'flex-end',
    },
    headerLeft: {
      display: 'flex',
      flexDirection: 'row', // Side by side in a single line
      alignItems: 'center', // Vertically center align
      gap: theme.spacing(0), // Gap between company name and overlay label
      flexWrap: 'wrap', // Allow wrapping if needed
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
    priceSection: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'baseline', // Align baseline for proper alignment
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
      whiteSpace: 'nowrap', // Prevent wrapping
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
    bottomChartsContainer: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(2),
      width: '100%',
    },
  };
};


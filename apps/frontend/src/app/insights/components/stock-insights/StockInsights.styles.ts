import { useTheme, alpha } from '@mui/material';
import {
  COMPONENT_COLORS,
  LayoutConfig,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useStockInsightsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      height: '100%',
      minHeight: theme.spacing(109.25), // 874px
      gap: theme.spacing(3), // 24px
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(1.5),
      ...commonStyles.padding(3),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      boxSizing: 'border-box' as const,
      [theme.breakpoints.down('lg')]: {
        gap: theme.spacing(2),
        ...commonStyles.padding(2),
        minHeight: 'auto',
      },
      [theme.breakpoints.down('md')]: {
        gap: theme.spacing(1.5),
        ...commonStyles.padding(1.5),
      },
    },
    bottomChartsContainer: {
      display: 'flex',
      flexDirection: 'row' as const,
      gap: theme.spacing(2),
      width: '100%',
      [theme.breakpoints.down('lg')]: {
        flexDirection: 'column' as const,
        gap: theme.spacing(2),
      },
      [theme.breakpoints.down('md')]: {
        gap: theme.spacing(1.5),
      },
    },
  };
};

export const useStockInsightsHeaderCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    headerCard: {
      display: 'flex',
      flexDirection: 'row' as const,
      gap: theme.spacing(2),
      width: '100%',
      minHeight: theme.spacing(16.75), // 134px
      height: 'auto',
      ...commonStyles.borderRadius(1.5),
      ...commonStyles.padding(2),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      boxSizing: 'border-box' as const,
      [theme.breakpoints.down('md')]: {
        flexDirection: 'column' as const,
        gap: theme.spacing(1.5),
        ...commonStyles.padding(1.5),
        minHeight: 'auto',
      },
    },
  };
};

export const useStockInsightsLeftCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    leftCard: {
      ...commonStyles.flexColumnGap(0),
      flex: LayoutConfig.STOCK_INSIGHTS.LEFT_CARD_FLEX,
      minWidth: 0,
      position: 'relative' as const,
      justifyContent: 'flex-start',
    },
    headerLeft: {
      ...commonStyles.flexRowGap(1.5), // Add gap between company name and overlay label
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap' as const,
    },
    companyName: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="h6"
      lineHeight: 1.4,
    },
    overlayLabel: {
      color: alpha(themeColors.white, 0.7),
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      lineHeight: 1.4,
    },
    priceSection: {
      ...commonStyles.flexRowGap(1.5),
      alignItems: 'flex-start', // Changed from 'baseline' to align to top
      ...commonStyles.mb(0.5),
    },
    mainPrice: {
      color: themeColors.green,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="h1"
      lineHeight: 1.2,
      ...commonStyles.mt(2),
    },
    priceChanges: {
      ...commonStyles.flexColumnGap(0.25),
      ...commonStyles.flexAlignStart,
      justifyContent: 'flex-start',
      lineHeight: 1.4,
      marginTop: theme.spacing(2), // Move up significantly more (12px)
    },
    priceChange: {
      color: themeColors.green,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      lineHeight: 1.2,
      whiteSpace: 'nowrap' as const,
      
    },
    alertSection: {
      ...commonStyles.flexRowGap(0.2),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap' as const,
      ...commonStyles.mt(1),
    },
    alertText: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      lineHeight: 1,
    },
    alertHighlight: {
      color: themeColors.red,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      lineHeight: 1,
    },
  };
};

export const useStockInsightsRightCardStyles = () => {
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
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
    },
    currencyValue: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
    },
    currencyValueRed: {
      color: themeColors.red,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
    },
  };
};

import { useTheme, alpha } from '@mui/material';
import {
  LayoutConfig,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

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
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap' as const,
    },
    companyName: {
      color: themeColors.white,
      fontSize: (theme.typography.h6.fontSize || '16px') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      fontFamily: theme.typography.fontFamily,
      lineHeight: 1.4,
    },
    overlayLabel: {
      color: alpha(themeColors.white, 0.7),
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      lineHeight: 1.4,
    },
    priceSection: {
      ...commonStyles.flexRowGap(1.5),
      alignItems: 'baseline',
      ...commonStyles.mb(0.5),
    },
    mainPrice: {
      color: themeColors.green,
      fontSize: (theme.typography.h1.fontSize || '28px') as string,
      fontWeight: (theme.typography.h1.fontWeight || 600) as number,
      fontFamily: theme.typography.fontFamily,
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
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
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
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      lineHeight: 1,
    },
    alertHighlight: {
      color: themeColors.red,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      lineHeight: 1,
    },
  };
};


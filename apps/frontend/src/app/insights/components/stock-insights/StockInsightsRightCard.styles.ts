import { useTheme } from '@mui/material';
import {
  LayoutConfig,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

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
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
    },
    currencyValue: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
    },
    currencyValueRed: {
      color: themeColors.red,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
    },
  };
};


import { useTheme } from '@mui/material';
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
      minHeight: LayoutConfig.STOCK_INSIGHTS.MIN_HEIGHT,
      gap: LayoutConfig.STOCK_INSIGHTS.GAP,
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(1.5),
      ...commonStyles.padding(3),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      boxSizing: 'border-box' as const,
    },
    bottomChartsContainer: {
      ...commonStyles.flexRowGap(2),
      width: '100%',
    },
  };
};


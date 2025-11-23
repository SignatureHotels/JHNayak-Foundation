import { useTheme } from '@mui/material';
import {
  COMPONENT_COLORS,
  LayoutConfig,
} from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useStockInsightsHeaderCardStyles = () => {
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
      boxSizing: 'border-box' as const,
    },
  };
};


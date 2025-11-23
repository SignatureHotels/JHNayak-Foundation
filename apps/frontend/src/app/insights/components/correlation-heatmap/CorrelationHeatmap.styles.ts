import { useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCorrelationHeatmapStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      flex: 1,
      minHeight: 0,
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
    },
    heatmapContainer: {
      ...commonStyles.flexColumnGap(0.5),
    },
  };
};


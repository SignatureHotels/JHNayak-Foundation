import { alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useLineChartStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.flexRowGap(0),
      justifyContent: 'center',
    },
    chartContainer: {
      width: '368px',
      height: '240px',
      ...commonStyles.padding(2),
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.borderRadius(1.25),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
  };
};


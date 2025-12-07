import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useLineChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.flexRowGap(0),
      justifyContent: 'center',
    },
    chartContainer: {
      width: theme.spacing(46), // 368px
      height: theme.spacing(30), // 240px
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


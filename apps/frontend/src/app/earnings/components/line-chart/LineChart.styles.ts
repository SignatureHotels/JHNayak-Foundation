import { useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useLineChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      display: 'flex',
      justifyContent: 'center',
    },
    chartContainer: {
      width: '368px',
      height: '240px',
      ...commonStyles.padding(2),
      ...commonStyles.backgroundColor(themeColors.grey2),
      borderRadius: '10px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      display: 'flex',
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
  };
};


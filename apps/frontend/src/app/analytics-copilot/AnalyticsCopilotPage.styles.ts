import { useTheme } from '@mui/material';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useAnalyticsCopilotPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  
  return {
    container: {
      ...commonStyles.mt(2),
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
    },
    content: {
      display: 'flex',
      gap: theme.spacing(2),
      width: '100%',
      flex: 1,
    },
    leftContainer: {
      width: 'calc((100% - 16px) / 2)',
      ...commonStyles.backgroundColor(themeColors.grey1),
      borderRadius: theme.spacing(2),
      border: `1px solid ${themeColors.grey3}`,
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      ...commonStyles.padding(2),
      boxSizing: 'border-box',
    },
    rightContainer: {
      width: 'calc((100% - 16px) / 2)',
      backgroundColor: themeColors.black,
      borderRadius: theme.spacing(2),
      border: `1px solid ${themeColors.grey3}`,
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      ...commonStyles.padding(2),
      boxSizing: 'border-box',
    },
  };
};


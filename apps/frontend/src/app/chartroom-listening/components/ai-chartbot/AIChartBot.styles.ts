import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAIChartBotStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      height: theme.spacing(50), // 400px / 8 = 50
      ...commonStyles.backgroundColor(themeColors.black),
      minHeight: 0,
      padding: 0,
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    messagesContainer: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      minHeight: 0,
      overflowY: 'auto' as const,
      padding: theme.spacing(2, 3),
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none' as const,
      msOverflowStyle: 'none' as const,
    },
  };
};


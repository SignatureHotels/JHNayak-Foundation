import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useActiveChartBoxStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: theme.spacing(42.375), // 339px / 8 = 42.375
      height: theme.spacing(50.125), // 401px / 8 = 50.125
      ...commonStyles.backgroundColor(themeColors.black),
      minHeight: 0,
      padding: 0,
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minHeight: 0,
      overflowY: 'auto' as const,
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none' as const,
      msOverflowStyle: 'none' as const,
    },
  };
};


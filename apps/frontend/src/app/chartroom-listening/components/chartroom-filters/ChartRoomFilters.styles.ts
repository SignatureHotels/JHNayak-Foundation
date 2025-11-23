import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useChartRoomFiltersStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      width: theme.spacing(28.75), // 230px / 8 = 28.75
      maxHeight: theme.spacing(87.5), // 700px / 8 = 87.5
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.padding(2),
      overflow: 'hidden' as const,
    },
    scrollableContent: {
      ...commonStyles.flexColumnGap(2),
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
    categoriesContainer: {
      ...commonStyles.flexColumnGap(3),
    },
  };
};


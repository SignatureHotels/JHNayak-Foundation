import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useActiveFiltersStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    activeFiltersContainer: {
      ...commonStyles.flexRowGap(1),
      flexWrap: 'wrap' as const,
    },
    activeFilterChip: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      color: themeColors.white,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      fontSize: (theme.typography.body2.fontSize || '12px') as string,
      height: theme.spacing(3),
      '& .MuiChip-label': {
        padding: '0 8px',
      },
      '& .MuiChip-deleteIcon': {
        color: themeColors.white,
        fontSize: theme.spacing(2),
        '&:hover': {
          color: themeColors.white,
          opacity: 0.7,
        },
      },
    },
  };
};


import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useFilterCategoryStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    categorySection: {
      ...commonStyles.flexColumnGap(1.5),
    },
    categoryTitle: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.button.fontWeight || 500) as number,
      lineHeight: 1.5,
    },
    optionsContainer: {
      ...commonStyles.flexRowGap(1),
      flexWrap: 'wrap' as const,
    },
    getFilterOption: (isSelected: boolean) => ({
      color: isSelected ? themeColors.green : themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      textTransform: 'none' as const,
      border: `1px solid ${
        isSelected ? themeColors.green : alpha(themeColors.white, 0.1)
      }`,
      ...commonStyles.borderRadius(1),
      padding: `${theme.spacing(0.5)} ${theme.spacing(1.5)}`,
      minWidth: 'auto',
      backgroundColor: 'transparent',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
        border: `1px solid ${
          isSelected ? themeColors.green : alpha(themeColors.white, 0.2)
        }`,
      },
    }),
  };
};


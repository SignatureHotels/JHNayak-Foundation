import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useDedicatedSearchSectionStyles = () => {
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
    searchContainer: {
      ...commonStyles.flexColumnGap(1.5),
    },
    searchInputContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.borderRadius(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      padding: theme.spacing(0.5, 1),
      '&:hover': {
        borderColor: alpha(themeColors.white, 0.2),
      },
      '&:focus-within': {
        borderColor: alpha(themeColors.white, 0.2),
      },
    },
    searchIcon: {
      color: alpha(themeColors.white, 0.7),
      flexShrink: 0,
    },
    searchInput: {
      flex: 1,
      '& .MuiInputBase-input': {
        color: themeColors.white,
        fontSize: (theme.typography.body2.fontSize || '14px') as string,
        padding: theme.spacing(0.5, 0),
        '&::placeholder': {
          color: alpha(themeColors.white, 0.7),
          opacity: 1,
        },
      },
      '& .MuiInput-underline:before': {
        display: 'none',
      },
      '& .MuiInput-underline:after': {
        display: 'none',
      },
      '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
        display: 'none',
      },
    },
    searchButton: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      color: themeColors.white,
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      width: theme.spacing(3.5), // 28px / 8 = 3.5
      height: theme.spacing(3.5),
      ...commonStyles.borderRadius(0.5),
      flexShrink: 0,
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    tagsContainer: {
      ...commonStyles.flexRowGap(1),
      flexWrap: 'wrap' as const,
    },
    searchTag: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      color: themeColors.white,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      fontSize: (theme.typography.body2.fontSize || '12px') as string,
      height: theme.spacing(3.5),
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


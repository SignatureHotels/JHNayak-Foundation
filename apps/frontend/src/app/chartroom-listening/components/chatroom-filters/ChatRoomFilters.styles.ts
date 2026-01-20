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
      maxHeight: theme.spacing(107.5), // 700px / 8 = 87.5
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.padding(2),
      overflow: 'hidden' as const,
      flexShrink: 0,
      [theme.breakpoints.down('xl')]: {
        width: theme.spacing(26),
        ...commonStyles.padding(1.5),
      },
      [theme.breakpoints.down('lg')]: {
        width: '100%',
        height: 'auto',
        maxHeight: theme.spacing(60),
      },
      [theme.breakpoints.down('md')]: {
        ...commonStyles.padding(1.5),
        maxHeight: theme.spacing(50),
      },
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

export const useFilterHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1),
    },
    headerLeft: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    filterIcon: {
      ...commonStyles.flexAlignCenter,
      '& svg': {
        color: themeColors.white,
      },
    },
    filterTitle: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h6"
      lineHeight: 1.25,
    },
    clearButton: {
      color: themeColors.green,
      // fontSize and fontWeight handled by Typography variant="body2"
      textTransform: 'none' as const,
      padding: 0,
      minWidth: 'auto',
      '&:hover': {
        backgroundColor: 'transparent',
        opacity: 0.8,
      },
    },
  };
};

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
      // fontSize handled by Typography variant="body2"
      height: theme.spacing(3),
      '& .MuiChip-label': {
        padding: `0 ${theme.spacing(1)}`, // 0 8px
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

export const useFilterCategoryStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    categorySection: {
      ...commonStyles.flexColumnGap(1.5),
    },
    categoryTitle: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
    },
    optionsContainer: {
      ...commonStyles.flexRowGap(1),
      flexWrap: 'wrap' as const,
    },
    getFilterOption: (isSelected: boolean) => ({
      color: isSelected ? themeColors.green : themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      textTransform: 'none' as const,
      border: `1px solid ${isSelected ? themeColors.green : alpha(themeColors.white, 0.1)
        }`,
      ...commonStyles.borderRadius(1),
      padding: `${theme.spacing(0.5)} ${theme.spacing(1.5)}`,
      minWidth: 'auto',
      backgroundColor: 'transparent',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
        border: `1px solid ${isSelected ? themeColors.green : alpha(themeColors.white, 0.2)
          }`,
      },
    }),
  };
};

export const useChatRoomSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    categorySection: {
      ...commonStyles.flexColumnGap(1.5),
    },
    categoryTitle: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
    },
    chatRoomOptions: {
      ...commonStyles.flexColumnGap(0.5),
    },
    chatRoomOption: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    checkbox: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      '&.Mui-checked': {
        color: themeColors.green,
      },
      '& .MuiSvgIcon-root': {
        fontSize: theme.spacing(2.25), // 18px / 8 = 2.25
      },
    },
    chatRoomLabel: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
      wordBreak: 'break-all' as const,
    },
  };
};

export const useDedicatedSearchSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    categorySection: {
      ...commonStyles.flexColumnGap(1.5),
    },
    categoryTitle: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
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
        // fontSize handled by Typography variant="body2"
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
      // fontSize handled by Typography variant="body2"
      height: theme.spacing(3.5),
      '& .MuiChip-label': {
        padding: `0 ${theme.spacing(1)}`, // 0 8px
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
    autocompleteListbox: {
      ...commonStyles.backgroundColor(themeColors.black), // Ensure background matches
      color: themeColors.white,
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      // Custom Scrollbar
      '&::-webkit-scrollbar': {
        width: '4px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.2),
        borderRadius: '4px',
      },
      '&::-webkit-scrollbar-thumb:hover': {
        background: alpha(themeColors.white, 0.3),
      },
    },
  };
};

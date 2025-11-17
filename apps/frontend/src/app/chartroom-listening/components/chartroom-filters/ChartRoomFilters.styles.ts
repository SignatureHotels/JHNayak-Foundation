import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';

export const useChartRoomFiltersStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '230px',
      maxHeight: '700px',
      backgroundColor: ComponentColors.BG_BLACK,
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      padding: theme.spacing(2),
      gap: theme.spacing(2),
      overflow: 'hidden',
    },
    scrollableContent: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      gap: theme.spacing(2),
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
    },
    header: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing(1),
    },
    headerLeft: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    filterIcon: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
      },
    },
    filterTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    clearButton: {
      color: themeColors.green,
      fontSize: '14px',
      fontWeight: 500,
      textTransform: 'none',
      padding: 0,
      minWidth: 'auto',
      '&:hover': {
        backgroundColor: 'transparent',
        opacity: 0.8,
      },
    },
    activeFiltersContainer: {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing(1),
    },
    activeFilterChip: {
      backgroundColor: ComponentColors.BG_GREY1,
      color: ComponentColors.TEXT_WHITE,
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      fontSize: '12px',
      height: '24px',
      '& .MuiChip-label': {
        padding: '0 8px',
      },
      '& .MuiChip-deleteIcon': {
        color: ComponentColors.TEXT_WHITE,
        fontSize: '16px',
        '&:hover': {
          color: ComponentColors.TEXT_WHITE,
          opacity: 0.7,
        },
      },
    },
    categoriesContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(3),
    },
    categorySection: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1.5),
    },
    categoryTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 500,
      lineHeight: 1.5,
    },
    optionsContainer: {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing(1),
    },
    filterOption: (isSelected: boolean) => ({
      color: isSelected
        ? themeColors.green
        : ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      textTransform: 'none',
      border: `1px solid ${
        isSelected ? themeColors.green : ComponentColors.BORDER_DEFAULT
      }`,
      borderRadius: theme.spacing(1),
      padding: `${theme.spacing(0.5)} ${theme.spacing(1.5)}`,
      minWidth: 'auto',
      backgroundColor: isSelected
        ? 'transparent'
        : 'transparent',
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        border: `1px solid ${
          isSelected ? themeColors.green : ComponentColors.BORDER_HOVER
        }`,
      },
    }),
    chatRoomOptions: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(0.5),
    },
    chatRoomOption: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    checkbox: {
      color: ComponentColors.TEXT_WHITE,
      padding: theme.spacing(0.5),
      '&.Mui-checked': {
        color: themeColors.green,
      },
      '& .MuiSvgIcon-root': {
        fontSize: '18px',
      },
    },
    chatRoomLabel: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '13px',
      fontWeight: 400,
      lineHeight: 1.5,
      wordBreak: 'break-all',
    },
    searchContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1.5),
      '& .MuiOutlinedInput-root': {
        backgroundColor: ComponentColors.BG_GREY2,
        '& fieldset': {
          borderColor: ComponentColors.BORDER_DEFAULT,
        },
        '&:hover fieldset': {
          borderColor: ComponentColors.BORDER_HOVER,
        },
        '&.Mui-focused fieldset': {
          borderColor: ComponentColors.BORDER_HOVER,
        },
        '& input': {
          color: ComponentColors.TEXT_WHITE,
          fontSize: '14px',
          '&::placeholder': {
            color: ComponentColors.TEXT_WHITE_70,
            opacity: 1,
          },
        },
      },
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
      },
    },
    tagsContainer: {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing(1),
    },
    searchTag: {
      backgroundColor: ComponentColors.BG_GREY1,
      color: ComponentColors.TEXT_WHITE,
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      fontSize: '12px',
      height: '28px',
      '& .MuiChip-label': {
        padding: '0 8px',
      },
      '& .MuiChip-deleteIcon': {
        color: ComponentColors.TEXT_WHITE,
        fontSize: '16px',
        '&:hover': {
          color: ComponentColors.TEXT_WHITE,
          opacity: 0.7,
        },
      },
    },
  };
};


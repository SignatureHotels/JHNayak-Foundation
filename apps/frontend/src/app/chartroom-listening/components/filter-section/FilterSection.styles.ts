import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';

export const useFilterSectionStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minWidth: 0,
    },
    filtersContainer: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(2),
      backgroundColor: ComponentColors.BG_GREY2,
      borderRadius: theme.spacing(1),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      padding: theme.spacing(1.5, 2),
    },
    dropdownButton: {
      backgroundColor: ComponentColors.BG_GREY2,
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 400,
      textTransform: 'none',
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      borderRadius: theme.spacing(0.5),
      padding: `${theme.spacing(0.75)} ${theme.spacing(1.5)}`,
      minWidth: 'auto',
      '&:hover': {
        backgroundColor: ComponentColors.BG_GREY1,
        border: `1px solid ${ComponentColors.BORDER_HOVER}`,
      },
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
        marginLeft: theme.spacing(0.5),
      },
    },
    menu: {
      '& .MuiPaper-root': {
        backgroundColor: ComponentColors.BG_GREY2,
        border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
        borderRadius: theme.spacing(0.5),
        marginTop: theme.spacing(0.5),
      },
      '& .MuiList-root': {
        padding: theme.spacing(0.5),
      },
    },
    menuItem: (isSelected: boolean) => ({
      color: isSelected
        ? themeColors.green
        : ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: isSelected ? 500 : 400,
      borderRadius: theme.spacing(0.5),
      padding: theme.spacing(1, 1.5),
      '&:hover': {
        backgroundColor: ComponentColors.BG_GREY1,
      },
    }),
  };
};


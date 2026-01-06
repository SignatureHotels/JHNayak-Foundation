import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useFilterSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
      ...commonStyles.mb(3),
    },
    leftSection: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    navButton: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      color: themeColors.white,
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.padding(0.75),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      minWidth: 'auto',
      width: theme.spacing(4),
      height: theme.spacing(4),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    dateButton: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      color: themeColors.white,
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      textTransform: 'none' as const,
      minWidth: 'auto',
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    datePickerPopper: {
      zIndex: 1300,
      '& .MuiPaper-root': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        ...commonStyles.borderRadius(1.5),
        ...commonStyles.padding(2),
        boxShadow: `0px 8px 24px ${alpha(themeColors.black, 0.4)}`,
      },
      '& .MuiPickersCalendarHeader-root': {
        color: themeColors.white,
        ...commonStyles.paddingY(1),
        ...commonStyles.mb(1),
        '& .MuiPickersCalendarHeader-label': {
          color: themeColors.white,
          fontWeight: theme.typography.h6.fontWeight as number,
        },
        '& .MuiIconButton-root': {
          color: themeColors.white,
          '&:hover': {
            ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
          },
        },
      },
      '& .MuiDayCalendar-header': {
        '& .MuiDayCalendar-weekDayLabel': {
          color: alpha(themeColors.white, 0.6),
          fontWeight: theme.typography.body1.fontWeight as number,
        },
      },
      '& .MuiDayCalendar-weekContainer': {
        '& .MuiButtonBase-root': {
          color: themeColors.white,
          ...commonStyles.borderRadius(0.5),
          '&:hover': {
            ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
          },
          '&.Mui-selected': {
            ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.3)),
            color: themeColors.white,
            fontWeight: theme.typography.h6.fontWeight as number,
            '&:hover': {
              ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.4)),
            },
            '&:focus': {
              ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.3)),
            },
          },
          '&.Mui-disabled': {
            color: alpha(themeColors.white, 0.2),
          },
        },
      },
      '& .MuiPickersArrowSwitcher-root': {
        '& .MuiIconButton-root': {
          color: themeColors.white,
          '&:hover': {
            ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
          },
        },
      },
    },
    rightSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    searchContainer: {
      flex: 1,
      maxWidth: theme.spacing(37.5), // 300px
    },
    dropdownButton: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      color: themeColors.white,
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      fontSize: '0.75rem',
      textTransform: 'none' as const,
      minWidth: 'auto',
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.2)}`,
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    menu: {
      '& .MuiPaper-root': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        ...commonStyles.borderRadius(0.5),
        ...commonStyles.mt(0.5),
      },
      '& .MuiList-root': {
        ...commonStyles.padding(0.5),
      },
    },
    menuItem: {
      color: themeColors.white,
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    },
    hiddenTextField: {
      display: 'none',
    },
  };
};


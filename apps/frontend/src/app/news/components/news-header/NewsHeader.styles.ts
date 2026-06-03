import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useNewsHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      width: '100%',
      ...commonStyles.mb(2),
    },
    titleRow: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    leftSection: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.8,
      },
    },
    backIcon: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
    },
    title: {
      color: themeColors.white,
      position: 'relative' as const,
      ...commonStyles.paddingBottom(0.5),
      '&::after': {
        content: '""',
        position: 'absolute' as const,
        bottom: 0,
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: alpha(themeColors.lightBlue, 0.5),
      },
    },
    rightSection: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      justifyContent: 'flex-end',
    },
    filtersRow: {
      display: 'grid',
      gridTemplateColumns: {
        xs: '1fr',
        sm: 'repeat(2, minmax(0, 1fr))',
        lg: 'minmax(300px, 1.1fr) 160px 160px minmax(300px, 1.35fr) 112px',
        xl: 'minmax(360px, 520px) 180px 180px minmax(420px, 1fr) 128px',
      },
      gap: theme.spacing(1.25),
      alignItems: 'center',
      width: '100%',
    },
    textField: {
      '& .MuiAutocomplete-popupIndicator, & .MuiAutocomplete-clearIndicator': {
        color: alpha(themeColors.white, 0.7),
      },
      '& .MuiInputBase-root': {
        height: theme.spacing(5),
        color: themeColors.white,
        backgroundColor: themeColors.grey1,
      },
      '& .MuiInputBase-input': {
        color: themeColors.white,
        '&::placeholder': {
          color: alpha(themeColors.white, 0.48),
          opacity: 1,
        },
      },
      '& .MuiInputLabel-root': {
        color: alpha(themeColors.white, 0.65),
      },
      '& .MuiInputLabel-root.Mui-focused': {
        color: themeColors.white,
      },
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(themeColors.white, 0.18),
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(themeColors.white, 0.35),
      },
      '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: alpha(themeColors.lightBlue, 0.7),
      },
      '& input[type="date"]::-webkit-calendar-picker-indicator': {
        filter: 'invert(1)',
      },
    },
    stockSearchField: {
      minWidth: 0,
    },
    autocompletePaper: {
      backgroundColor: themeColors.grey2,
      color: themeColors.white,
      border: `1px solid ${alpha(themeColors.white, 0.12)}`,
      '& .MuiAutocomplete-option': {
        minHeight: theme.spacing(5),
        '&[aria-selected="true"]': {
          backgroundColor: alpha(themeColors.lightBlue, 0.16),
        },
        '&.Mui-focused': {
          backgroundColor: alpha(themeColors.white, 0.08),
        },
      },
    },
    newsSearchField: {
      minWidth: 0,
    },
    clearButton: {
      height: theme.spacing(5),
      minWidth: theme.spacing(12),
      color: themeColors.white,
      borderColor: alpha(themeColors.white, 0.22),
      backgroundColor: themeColors.grey1,
      whiteSpace: 'nowrap' as const,
      textTransform: 'uppercase' as const,
      fontWeight: 700,
      letterSpacing: 0,
      '&:hover': {
        borderColor: alpha(themeColors.white, 0.4),
        backgroundColor: alpha(themeColors.white, 0.06),
      },
      [theme.breakpoints.down('lg')]: {
        width: '100%',
      },
    },
  };
};

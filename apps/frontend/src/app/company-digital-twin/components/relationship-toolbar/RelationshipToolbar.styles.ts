import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useRelationshipToolbarStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap' as const,
      gap: theme.spacing(1.5),
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      padding: `${theme.spacing(1.25)} ${theme.spacing(2)}`,
      [theme.breakpoints.down('md')]: {
        padding: `${theme.spacing(1.25)} ${theme.spacing(1.5)}`,
      },
    },
    leftGroup: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap' as const,
      gap: theme.spacing(1.5),
      minWidth: 0,
      flex: 1,
    },
    controlGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
      minWidth: 0,
    },
    label: {
      color: themeColors.textSecondary,
      whiteSpace: 'nowrap' as const,
      fontSize: theme.typography.body2.fontSize,
    },
    select: {
      minWidth: theme.spacing(26),
      height: theme.spacing(4.5),
      color: themeColors.white,
      backgroundColor: themeColors.grey2,
      borderRadius: theme.spacing(0.75),
      border: `1px solid ${alpha(themeColors.white, 0.16)}`,
      '& .MuiOutlinedInput-notchedOutline': {
        border: 'none',
      },
      '&:hover .MuiOutlinedInput-notchedOutline': {
        border: 'none',
      },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        border: `1px solid ${alpha(themeColors.lightBlue, 0.6)}`,
      },
      '& .MuiSelect-select': {
        padding: `${theme.spacing(1)} ${theme.spacing(1.5)}`,
        paddingRight: `${theme.spacing(4)} !important`,
      },
      '& .MuiSvgIcon-root': {
        color: themeColors.textSecondary,
      },
    },
    menuPaper: {
      backgroundColor: themeColors.grey2,
      border: `1px solid ${alpha(themeColors.white, 0.12)}`,
      '& .MuiMenuItem-root': {
        color: themeColors.white,
        fontSize: theme.typography.body2.fontSize,
      },
      '& .MuiMenuItem-root.Mui-selected': {
        backgroundColor: alpha(themeColors.lightBlue, 0.16),
      },
      '& .MuiMenuItem-root:hover': {
        backgroundColor: alpha(themeColors.white, 0.08),
      },
    },
    searchInput: {
      minWidth: theme.spacing(24),
      '& .MuiOutlinedInput-root': {
        height: theme.spacing(4.5),
        color: themeColors.white,
        backgroundColor: themeColors.grey2,
        borderRadius: theme.spacing(0.75),
        '& fieldset': {
          borderColor: alpha(themeColors.white, 0.16),
        },
        '&:hover fieldset': {
          borderColor: alpha(themeColors.white, 0.28),
        },
        '&.Mui-focused fieldset': {
          borderColor: alpha(themeColors.lightBlue, 0.6),
        },
      },
      '& .MuiInputBase-input::placeholder': {
        color: themeColors.textSecondary,
        opacity: 1,
      },
    },
    actionsGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
      flexShrink: 0,
    },
    actionButton: {
      height: theme.spacing(4.5),
      textTransform: 'none' as const,
      color: themeColors.white,
      borderColor: alpha(themeColors.white, 0.2),
      backgroundColor: 'transparent',
      whiteSpace: 'nowrap' as const,
      '&:hover': {
        borderColor: alpha(themeColors.lightBlue, 0.6),
        backgroundColor: alpha(themeColors.lightBlue, 0.08),
      },
    },
    stats: {
      color: themeColors.textSecondary,
      whiteSpace: 'nowrap' as const,
      fontSize: theme.typography.body2.fontSize,
      marginLeft: theme.spacing(1),
      [theme.breakpoints.down('md')]: {
        width: '100%',
        marginLeft: 0,
        textAlign: 'left' as const,
      },
    },
  };
};

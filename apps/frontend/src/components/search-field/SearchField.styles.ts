import { useTheme } from '@mui/material';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useSearchFieldStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    root: {
      padding: `${theme.spacing(0.5)} ${theme.spacing(1)} !important`,
      // height: theme.spacing(4.5), // 36px
      // minHeight: theme.spacing(4.5), // 36px
    },
    contentContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      height: '100%',
    },
    leftIcon: {
      color: themeColors.textSecondary,
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      width: 'auto',
      height: 'auto',
    },
    inputField: {
      flex: 1,
      minWidth: 0, // important for flex children in some browsers
      '& .MuiOutlinedInput-root': {
        backgroundColor: 'transparent',
        border: 'none',
        height: '100%',
        padding: 0,
        '& fieldset': {
          border: 'none',
        },
        '&:hover fieldset': {
          border: 'none',
        },
        '&.Mui-focused fieldset': {
          border: 'none',
        },
        '& .MuiOutlinedInput-input': {
          padding: 0,
          height: '100%',
          boxSizing: 'border-box',
        },
      },
    },
    inputProps: {
      color: themeColors.white,
      '&::placeholder': {
        color: themeColors.textSecondary,
      },
    },
    rightIcon: {
      backgroundColor: themeColors.grey3,
      color: themeColors.white,
      borderRadius: theme.spacing(0.75),
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      width: theme.spacing(4), // 32px
      height: theme.spacing(4), // 32px
      '&:disabled': {
        color: themeColors.textSecondary,
        backgroundColor: themeColors.grey2,
      },
      '&:hover:not(:disabled)': {
        backgroundColor: themeColors.grey3,
        opacity: 0.9,
      },
    },
  };
};

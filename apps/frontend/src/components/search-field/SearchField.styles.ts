import { useTheme } from '@mui/material';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useSearchFieldStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    root: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      backgroundColor: themeColors.grey2,
      borderRadius: theme.spacing(1),
      ...commonStyles.padding(1),
    },
    leftIcon: {
      color: themeColors.textSecondary,
    },
    inputField: {
      '& .MuiOutlinedInput-root': {
        backgroundColor: 'transparent',
        border: 'none',
        '& fieldset': {
          border: 'none',
        },
        '&:hover fieldset': {
          border: 'none',
        },
        '&.Mui-focused fieldset': {
          border: 'none',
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
      color: themeColors.lightBlue,
      '&:disabled': {
        color: themeColors.textSecondary,
      },
      '&:hover:not(:disabled)': {
        backgroundColor: themeColors.grey3,
      },
    },
  };
};


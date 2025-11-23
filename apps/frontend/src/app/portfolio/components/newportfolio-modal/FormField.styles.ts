import { alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useFormFieldStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    fieldWrapper: {
      ...commonStyles.flexColumnGap(1),
    },
    label: {
      color: themeColors.white,
    },
    textField: {
      '& .MuiInputLabel-root': {
        display: 'none',
      },
      '& .MuiOutlinedInput-root': {
        backgroundColor: themeColors.grey1,
        ...commonStyles.borderRadius(1),
        '& fieldset': {
          borderColor: alpha(themeColors.white, 0.1),
        },
        '&:hover fieldset': {
          borderColor: alpha(themeColors.white, 0.2),
        },
        '&.Mui-focused fieldset': {
          borderColor: alpha(themeColors.white, 0.3),
        },
      },
    },
    input: {
      color: themeColors.white,
      '&::placeholder': {
        color: alpha(themeColors.white, 0.5),
        opacity: 1,
      },
    },
  };
};


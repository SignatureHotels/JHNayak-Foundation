import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAIChartBotInputStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    inputContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(2, 3),
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      flexShrink: 0,
    },
    inputField: {
      '& .MuiOutlinedInput-root': {
        ...commonStyles.backgroundColor(themeColors.grey2),
        ...commonStyles.borderRadius(1),
        color: themeColors.white,
        '& fieldset': {
          borderColor: alpha(themeColors.white, 0.1),
        },
        '&:hover fieldset': {
          borderColor: alpha(themeColors.white, 0.2),
        },
        '&.Mui-focused fieldset': {
          borderColor: alpha(themeColors.white, 0.2),
        },
        '& input': {
          color: themeColors.white,
          fontSize: (theme.typography.body2.fontSize || '14px') as string,
          padding: theme.spacing(1.5, 2),
          '&::placeholder': {
            color: alpha(themeColors.white, 0.7),
            opacity: 1,
          },
        },
      },
    },
    sendButton: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
      '&:disabled': {
        opacity: 0.5,
      },
    },
  };
};


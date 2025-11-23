import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCopilotInputStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      ...commonStyles.mb(3),
    },
    inputContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      border: `1px solid ${alpha(themeColors.white, 0.98)}`,
      ...commonStyles.borderRadius(1),
      ...commonStyles.backgroundColor(alpha(themeColors.white, 0.05)),
      ...commonStyles.paddingX(1),
      ...commonStyles.paddingY(0.5),
    },
    plusIconButton: {
      width: theme.spacing(4),
      height: theme.spacing(4),
      minWidth: theme.spacing(4),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(themeColors.white),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.padding(0),
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.9)),
      },
      '& svg': {
        color: themeColors.black,
      },
    },
    iconColor: themeColors.black,
    textField: {
      flex: 1,
      '& .MuiInputBase-root': {
        color: themeColors.white,
        fontSize: theme.typography.body2.fontSize as string,
        fontFamily: theme.typography.fontFamily,
        '&::before': {
          display: 'none',
        },
        '&::after': {
          display: 'none',
        },
        '&:hover': {
          '&::before': {
            display: 'none',
          },
        },
        '&.Mui-focused': {
          '&::before': {
            display: 'none',
          },
          '&::after': {
            display: 'none',
          },
        },
      },
      '& .MuiInputBase-input': {
        color: themeColors.white,
        ...commonStyles.paddingY(1),
        ...commonStyles.paddingX(0),
        '&::placeholder': {
          color: alpha(themeColors.white, 0.5),
          opacity: 1,
        },
      },
    },
    sendButton: {
      width: theme.spacing(4),
      height: theme.spacing(4),
      minWidth: theme.spacing(4),
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.backgroundColor(themeColors.white),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.padding(0),
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.9)),
      },
      '&:disabled': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.94)),
      },
      '& svg': {
        color: themeColors.black,
      },
    },
  };
};


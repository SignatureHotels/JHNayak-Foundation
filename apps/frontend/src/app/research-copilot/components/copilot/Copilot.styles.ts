import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCopilotStyles = () => {
  const commonStyles = useCommonStyles();
  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      height: '100%',
    },
  };
};

export const useCopilotHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    container: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1),
    },
    rightComponentStack: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    shareText: {
      color: themeColors.white,
      cursor: 'pointer',
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    downloadButton: {
      ...commonStyles.backgroundColor(themeColors.white),
      color: themeColors.textSecondary,
      textTransform: 'none' as const,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.black),
        opacity: 0.9,
      },
    },
    promptHeaderContainer: {
      position: 'relative' as const,
      ...commonStyles.mt(2),
      ...commonStyles.mb(1),
    },
    promptTitle: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: (theme.typography.body1.fontWeight || 500) as number,
    },
    iconButtonsStack: {
      ...commonStyles.flexRowGap(1),
      position: 'absolute' as const,
      right: 0,
      top: 0,
    },
    iconButton: {
      color: themeColors.white,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.black),
      },
    },
    iconColor: themeColors.white,
    downloadIconColor: themeColors.lightBlue,
  };
};

export const useCopilotChatAreaStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    root: {
      flex: 1,
      height: '100%',
      minHeight: '530px',
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(1),
      paddingTop: 0,
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingBottom(2),
      overflowY: 'scroll',
      overflowX: 'hidden',
      // White scrollbar styling - always visible
      '&::-webkit-scrollbar': {
        width: '8px',
        '-webkit-appearance': 'none',
      },
      '&::-webkit-scrollbar:vertical': {
        width: '8px',
      },
      '&::-webkit-scrollbar-track': {
        ...commonStyles.backgroundColor(themeColors.grey3),
        ...commonStyles.borderRadius(0.5),
      },
      '&::-webkit-scrollbar-thumb': {
        ...commonStyles.backgroundColor(themeColors.white),
        ...commonStyles.borderRadius(0.5),
        minHeight: '20px',
        '&:hover': {
          ...commonStyles.backgroundColor(themeColors.grey3),
        },
      },
      // Firefox scrollbar
      scrollbarWidth: 'thin' as const,
      scrollbarColor: `${themeColors.white} ${themeColors.grey1}`,
    },
    promptBox: {
      ...commonStyles.padding(2),
      ...commonStyles.mb(1),
      border: `1px solid ${alpha(themeColors.white, 1)}`,
      ...commonStyles.borderRadius(1),
      minHeight: '100px',
    },
    promptText: {
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
      color: themeColors.white,
    },
    actionsStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    editButton: {
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    },
    editIconColor: themeColors.textSecondary,
    timeAgoText: {
      color: themeColors.textSecondary,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
    },
    editButtonBox: {
      color: themeColors.black,
      cursor: 'pointer',
      ...commonStyles.backgroundColor(themeColors.white),
      ...commonStyles.paddingX(1),
      ...commonStyles.paddingY(0.25),
      ...commonStyles.borderRadius(0.5),
      border: 'none',
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey2),
      },
    },
  };
};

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

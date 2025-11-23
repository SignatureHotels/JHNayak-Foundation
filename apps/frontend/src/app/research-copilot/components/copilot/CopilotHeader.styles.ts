import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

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


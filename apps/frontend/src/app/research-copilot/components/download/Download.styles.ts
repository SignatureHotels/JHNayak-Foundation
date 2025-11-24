import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useDownloadStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    dialog: {
      '& .MuiDialog-paper': {
        ...commonStyles.backgroundColor(themeColors.black),
        ...commonStyles.borderRadius(1),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
        minWidth: '500px',
        maxWidth: '600px',
      },
    },
    dialogContent: {
      ...commonStyles.padding(3),
    },
    headerContainer: {
      ...commonStyles.mb(3),
      position: 'relative' as const,
    },
    headerContent: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    closeButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      position: 'absolute' as const,
      top: 0,
      right: 0,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.black),
      },
    },
    optionsContainer: {
      ...commonStyles.flexColumnGap(2),
    },
    descriptionText: {
      color: themeColors.white,
      opacity: 0.8,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      ...commonStyles.mt(0.5),
    },
    closeIconColor: themeColors.white,
    downloadIconColor: themeColors.lightBlue,
  };
};

export const useDownloadOptionCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    card: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(2),
      cursor: 'pointer',
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey2),
      },
    },
    optionText: {
      flex: 1,
      ...commonStyles.flexColumnGap(0.5),
    },
    titleText: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight as number,
    },
    descriptionText: {
      color: themeColors.textSecondary,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    iconColor: themeColors.white,
  };
};

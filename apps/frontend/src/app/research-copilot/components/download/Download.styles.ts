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
        minWidth: theme.spacing(62.5), // 500px
        maxWidth: theme.spacing(75), // 600px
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
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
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
      // fontSize, fontFamily, and fontWeight handled by Typography variant="h6"
    },
    descriptionText: {
      color: themeColors.textSecondary,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
    },
    iconColor: themeColors.white,
  };
};

export const useShareEmailModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    dialog: {
      '& .MuiDialog-paper': {
        ...commonStyles.backgroundColor(themeColors.black),
        ...commonStyles.borderRadius(1),
        border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      },
    },
    dialogTitle: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    dialogContent: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: theme.spacing(2),
      marginTop: theme.spacing(2),
    },
    textField: {
      '& .MuiOutlinedInput-root': {
        color: themeColors.white,
        '& fieldset': { borderColor: alpha(themeColors.white, 0.23) },
        '&:hover fieldset': { borderColor: themeColors.white },
      },
      '& .MuiInputLabel-root': { color: alpha(themeColors.white, 0.7) },
      '& .MuiInputLabel-root.Mui-focused': { color: themeColors.white }, // Using white instead of COMPONENT_COLORS.TEXT_WHITE causing import issues
    },
    dialogActions: {
      padding: theme.spacing(2),
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    cancelButton: {
      color: alpha(themeColors.white, 0.6),
    },
    sendButton: {
      backgroundColor: themeColors.white,
      color: themeColors.black,
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.9),
      },
    },
  };
};

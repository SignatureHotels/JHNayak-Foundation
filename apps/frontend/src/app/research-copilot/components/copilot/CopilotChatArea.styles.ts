import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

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
      scrollbarWidth: 'thin',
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


import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useResearchSummaryStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  return {
    root: {
      ...commonStyles.flexColumnGap(0),
      height: '100%',
    },
    iconGroup: {
      ...commonStyles.flexRowGap(1),
      justifyContent: 'flex-end',
      ...commonStyles.mb(2),
    },
    iconButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      width: theme.spacing(3),
      height: theme.spacing(3),
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
    },
    iconColor: themeColors.white,
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(2),
    },
    headerTitle: {
      fontSize: theme.typography.h5.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight as number,
      color: themeColors.white,
    },
    pencilIconButton: {
      color: themeColors.black,
      ...commonStyles.padding(0.5),
      width: theme.spacing(4),
      height: theme.spacing(4),
      ...commonStyles.backgroundColor(themeColors.white),
      borderRadius: '50%',
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.white),
        opacity: 0.9,
      },
    },
    pencilIconColor: themeColors.black,
    content: {
      flex: 1,
      overflow: 'hidden',
    },
    executiveSummary: {
      ...commonStyles.mb(3),
    },
    summaryText: {
      ...commonStyles.mb(1),
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
      color: themeColors.white,
    },
    list: {
      ...commonStyles.my(1),
      ...commonStyles.paddingLeft(3),
      listStyleType: 'disc',
      '& li': {
        ...commonStyles.mb(0.5),
        '&::marker': {
          color: themeColors.white,
        },
      },
    },
    listItemText: {
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      color: themeColors.white,
    },
    paragraph: {
      ...commonStyles.mt(2),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      color: themeColors.white,
    },
    aiSuggestionBox: {
      ...commonStyles.backgroundColor(themeColors.green),
      ...commonStyles.borderRadius(1),
      ...commonStyles.padding(2),
      ...commonStyles.mb(3),
    },
    aiSuggestionLabel: {
      ...commonStyles.mb(1),
      fontSize: (theme.typography.subtitle2?.fontSize || theme.typography.body2.fontSize) as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: (theme.typography.subtitle2?.fontWeight || theme.typography.body2.fontWeight) as number,
      color: themeColors.black,
    },
    aiSuggestionText: {
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      color: themeColors.black,
    },
  };
};


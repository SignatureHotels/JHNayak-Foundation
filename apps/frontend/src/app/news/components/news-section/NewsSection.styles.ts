import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useNewsSectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      minHeight: theme.spacing(64),
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(1),
      border: `1px solid ${alpha(themeColors.white, 0.14)}`,
      ...commonStyles.padding(3),
      boxSizing: 'border-box' as const,
      ...commonStyles.flexColumnGap(2),
      [theme.breakpoints.down('md')]: {
        ...commonStyles.padding(2),
      },
    },
    headerRow: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
      [theme.breakpoints.down('sm')]: {
        flexDirection: 'column' as const,
        alignItems: 'stretch',
      },
    },
    sectionTitle: {
      color: themeColors.white,
    },
    titleWithCounts: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap' as const,
    },
    countGroup: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap' as const,
    },
    countPill: {
      color: themeColors.lightBlue,
      backgroundColor: alpha(themeColors.lightBlue, 0.12),
      border: `1px solid ${alpha(themeColors.lightBlue, 0.24)}`,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingX(1),
      py: 0.35,
      lineHeight: 1.4,
      fontWeight: 700,
      whiteSpace: 'nowrap' as const,
    },
    sectionSubtitle: {
      color: themeColors.textSecondary,
      ...commonStyles.mt(0.5),
    },
    tabGroup: {
      height: theme.spacing(5),
      backgroundColor: themeColors.grey1,
      border: `1px solid ${alpha(themeColors.white, 0.16)}`,
      ...commonStyles.borderRadius(1),
      overflow: 'hidden',
      '& .MuiToggleButtonGroup-grouped': {
        border: 0,
        margin: 0,
        '&:not(:first-of-type)': {
          borderLeft: `1px solid ${alpha(themeColors.white, 0.08)}`,
        },
      },
    },
    tabButton: {
      minWidth: theme.spacing(12),
      height: theme.spacing(5),
      color: themeColors.textSecondary,
      textTransform: 'none' as const,
      fontWeight: 700,
      letterSpacing: 0,
      ...commonStyles.paddingX(2),
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.08),
        color: themeColors.white,
      },
      '&.Mui-selected': {
        backgroundColor: alpha(themeColors.lightBlue, 0.22),
        color: themeColors.lightBlue,
        '&:hover': {
          backgroundColor: alpha(themeColors.lightBlue, 0.24),
        },
      },
      [theme.breakpoints.down('sm')]: {
        flex: 1,
      },
    },
    divider: {
      height: theme.spacing(0.125),
      backgroundColor: alpha(themeColors.white, 0.1),
      flexShrink: 0,
    },
    list: {
      ...commonStyles.flexColumnGap(2),
      minHeight: theme.spacing(48),
      maxHeight: theme.spacing(88),
      overflowY: 'auto',
      pr: 1,
      '&::-webkit-scrollbar': {
        width: theme.spacing(0.75),
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: alpha(themeColors.white, 0.18),
        borderRadius: theme.spacing(1),
      },
    },
    item: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      alignItems: 'flex-start',
      textDecoration: 'none',
      color: 'inherit',
      ...commonStyles.padding(1.5),
      ...commonStyles.borderRadius(1),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      backgroundColor: alpha(themeColors.white, 0.025),
      cursor: 'pointer',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.045),
        borderColor: alpha(themeColors.lightBlue, 0.22),
      },
      [theme.breakpoints.down('sm')]: {
        flexDirection: 'column' as const,
      },
    },
    nonClickableItem: {
      cursor: 'default',
    },
    itemContent: {
      minWidth: 0,
      ...commonStyles.flexColumnGap(0.75),
    },
    source: {
      color: alpha(themeColors.white, 0.65),
      overflowWrap: 'anywhere' as const,
    },
    headline: {
      color: themeColors.white,
      lineHeight: 1.35,
      overflowWrap: 'anywhere' as const,
    },
    description: {
      color: themeColors.textSecondary,
      lineHeight: 1.4,
      overflowWrap: 'anywhere' as const,
    },
    descriptionLink: {
      color: themeColors.lightBlue,
      textDecoration: 'underline',
      textUnderlineOffset: theme.spacing(0.25),
      '&:hover': {
        color: alpha(themeColors.lightBlue, 0.82),
      },
    },
    dateText: {
      color: alpha(themeColors.white, 0.68),
      whiteSpace: 'nowrap' as const,
      [theme.breakpoints.down('sm')]: {
        whiteSpace: 'normal' as const,
      },
    },
    statusText: {
      color: alpha(themeColors.white, 0.7),
      ...commonStyles.padding(2),
    },
  };
};

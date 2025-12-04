import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useActiveChartBoxStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: theme.spacing(42.375), // 339px / 8 = 42.375
      height: theme.spacing(50.125), // 401px / 8 = 50.125
      ...commonStyles.backgroundColor(themeColors.black),
      minHeight: 0,
      padding: 0,
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minHeight: 0,
      overflowY: 'auto' as const,
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none' as const,
      msOverflowStyle: 'none' as const,
    },
    loadingContainer: {
      padding: theme.spacing(2),
      color: themeColors.white,
      textAlign: 'center' as const,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
    },
    emptyContainer: {
      padding: theme.spacing(2),
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      textAlign: 'center' as const,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
    },
  };
};

export const useActiveChartBoxHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(1.5, 2),
      borderBottom: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
    },
    headerLeft: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    headerTitle: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      lineHeight: 1.5,
    },
    headerRight: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    commentsCount: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: (theme.typography.body2.fontSize || '12px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
    },
    separator: {
      width: '1px',
      height: theme.spacing(1.5),
      backgroundColor: COMPONENT_COLORS.BORDER_DEFAULT,
    },
  };
};

export const useActiveChartBoxCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    postContainer: {
      ...commonStyles.flexColumnGap(1),
      padding: theme.spacing(1.5, 2),
    },
    userInfo: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    avatar: {
      width: theme.spacing(4),
      height: theme.spacing(4),
      ...commonStyles.backgroundColor(themeColors.grey1),
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.button.fontWeight || 500) as number,
      flexShrink: 0,
    },
    userDetails: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      minWidth: 0,
    },
    username: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '13px') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      lineHeight: 1.4,
    },
    timestamp: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: (theme.typography.body2.fontSize || '12px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      lineHeight: 1.4,
      marginLeft: 'auto',
    },
    postContent: {
      ...commonStyles.flexColumnGap(0.5),
      ...commonStyles.paddingLeft(5),
      ...commonStyles.mt(0.5),
    },
    headline: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '13px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      lineHeight: 1.4,
    },
    source: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: (theme.typography.body2.fontSize || '11px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      lineHeight: 1.4,
      ...commonStyles.mt(0.25),
    },
    engagementContainer: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.paddingLeft(5),
      ...commonStyles.mt(0.5),
    },
    voteContainer: {
      ...commonStyles.flexRowGap(0.25),
      ...commonStyles.flexAlignCenter,
    },
    upvoteCount: {
      color: themeColors.green,
      fontSize: (theme.typography.body2.fontSize || '12px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
    },
    downvoteCount: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '12px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
    },
    separatorLine: {
      width: 'calc(100% - 32px)',
      height: '1px',
      backgroundColor: COMPONENT_COLORS.BORDER_DEFAULT,
      ...commonStyles.ml(5),
      ...commonStyles.mr(2),
    },
  };
};

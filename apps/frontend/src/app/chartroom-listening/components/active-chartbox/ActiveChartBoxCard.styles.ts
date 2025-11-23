import { useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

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


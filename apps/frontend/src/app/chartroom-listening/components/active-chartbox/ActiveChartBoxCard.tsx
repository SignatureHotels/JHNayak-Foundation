import { Box, Typography, Avatar, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COMPONENT_COLORS,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { ChatPost } from '../../mock-data/active-chatbox';

interface ActiveChartBoxCardProps {
  post: ChatPost;
  isLast: boolean;
}

const useActiveChartBoxCardStyles = () => {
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
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.button.fontWeight || 500,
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
      fontSize: theme.typography.body2.fontSize || '13px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      lineHeight: 1.4,
    },
    timestamp: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.body2.fontSize || '12px',
      fontWeight: theme.typography.body2.fontWeight || 400,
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
      fontSize: theme.typography.body2.fontSize || '13px',
      fontWeight: theme.typography.body2.fontWeight || 400,
      lineHeight: 1.4,
    },
    source: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.body2.fontSize || '11px',
      fontWeight: theme.typography.body2.fontWeight || 400,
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
      fontSize: theme.typography.body2.fontSize || '12px',
      fontWeight: theme.typography.body2.fontWeight || 400,
    },
    downvoteCount: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize || '12px',
      fontWeight: theme.typography.body2.fontWeight || 400,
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

const ActiveChartBoxCard = ({ post, isLast }: ActiveChartBoxCardProps) => {
  const styles = useActiveChartBoxCardStyles();

  return (
    <>
      <Box sx={styles.postContainer}>
        {/* User Info */}
        <Box sx={styles.userInfo}>
          <Avatar sx={styles.avatar}>{post.username.charAt(0)}</Avatar>
          <Box sx={styles.userDetails}>
            <Typography sx={styles.username}>{post.username}</Typography>
          </Box>
          <Typography sx={styles.timestamp}>{post.timestamp}</Typography>
        </Box>

        {/* Post Content */}
        <Box sx={styles.postContent}>
          <Typography sx={styles.headline}>{post.headline}</Typography>
          <Typography sx={styles.source}>
            {COMPONENT_LABELS.SOURCE} {post.source}
          </Typography>
        </Box>

        {/* Engagement Metrics */}
        <Box sx={styles.engagementContainer}>
          <Box sx={styles.voteContainer}>
            <Icon
              path={COMPONENT_ICONS.ARROW_UP}
              size={0.9}
              color={themeColors.green}
            />
            <Typography sx={styles.upvoteCount}>{post.upvotes}</Typography>
          </Box>
          <Box sx={styles.voteContainer}>
            <Icon
              path={COMPONENT_ICONS.ARROW_DOWN}
              size={0.9}
              color={themeColors.white}
            />
            <Typography sx={styles.downvoteCount}>{post.downvotes}</Typography>
          </Box>
        </Box>
      </Box>
      {!isLast && <Box sx={styles.separatorLine} />}
    </>
  );
};

export default ActiveChartBoxCard;

import { Box, Typography, Avatar } from '@mui/material';
import Icon from '@mdi/react';
import { useTheme } from '@mui/material';
import {
  ComponentIcons,
  ComponentLabels,
  ComponentColors,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { ChatPost } from '../../mock-data/active-chatbox';

interface ActiveChartBoxCardProps {
  post: ChatPost;
  isLast: boolean;
}

const useActiveChartBoxCardStyles = () => {
  const theme = useTheme();

  return {
    postContainer: {
      display: 'flex',
      flexDirection: 'column',
      padding: theme.spacing(1.5, 2),
      gap: theme.spacing(1),
    },
    userInfo: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
      width: '100%',
    },
    avatar: {
      width: '32px',
      height: '32px',
      backgroundColor: ComponentColors.BG_GREY1,
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 500,
      flexShrink: 0,
    },
    userDetails: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      minWidth: 0,
    },
    username: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '13px',
      fontWeight: 600,
      lineHeight: 1.4,
    },
    timestamp: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '12px',
      fontWeight: 400,
      lineHeight: 1.4,
      marginLeft: 'auto',
    },
    postContent: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(0.5),
      paddingLeft: theme.spacing(5), // Align with username (avatar 32px + gap 8px = 40px, then small gap)
      marginTop: theme.spacing(0.5),
    },
    headline: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '13px',
      fontWeight: 400,
      lineHeight: 1.4,
    },
    source: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '11px',
      fontWeight: 400,
      lineHeight: 1.4,
      marginTop: theme.spacing(0.25),
    },
    engagementContainer: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1.5),
      paddingLeft: theme.spacing(5), // Align with headline
      marginTop: theme.spacing(0.5),
    },
    voteContainer: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(0.25),
    },
    upvoteCount: {
      color: themeColors.green,
      fontSize: '12px',
      fontWeight: 400,
    },
    downvoteCount: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '12px',
      fontWeight: 400,
    },
    separatorLine: {
      width: 'calc(100% - 32px)',
      height: '1px',
      backgroundColor: ComponentColors.BORDER_DEFAULT,
      marginLeft: theme.spacing(5),
      marginRight: theme.spacing(2),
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
            {ComponentLabels.SOURCE} {post.source}
          </Typography>
        </Box>

        {/* Engagement Metrics */}
        <Box sx={styles.engagementContainer}>
          <Box sx={styles.voteContainer}>
            <Icon
              path={ComponentIcons.ARROW_UP}
              size={0.9}
              color={themeColors.green}
            />
            <Typography sx={styles.upvoteCount}>{post.upvotes}</Typography>
          </Box>
          <Box sx={styles.voteContainer}>
            <Icon
              path={ComponentIcons.ARROW_DOWN}
              size={0.9}
              color={ComponentColors.TEXT_WHITE}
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

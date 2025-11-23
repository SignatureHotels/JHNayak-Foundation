import { Box, Typography, Avatar } from '@mui/material';
import Icon from '@mdi/react';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { ChatPost } from '../../mock-data/active-chatbox';
import { useActiveChartBoxCardStyles } from './ActiveChartBoxCard.styles';

interface ActiveChartBoxCardProps {
  post: ChatPost;
  isLast: boolean;
}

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

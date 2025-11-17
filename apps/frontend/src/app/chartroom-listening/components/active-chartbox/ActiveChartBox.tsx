import { Box, Typography, Avatar } from '@mui/material';
import Icon from '@mdi/react';
import { useActiveChartBoxStyles } from './ActiveChartBox.styles';
import {
  ComponentIcons,
  ComponentLabels,
  ComponentColors,
} from '../../utils/constants';
import { chatPosts, totalComments } from '../mock-data/active-chatbox';
import { CardLayout } from '../../../../components/card-layout';
import { themeColors } from '../../../../theme/palette';

const ActiveChartBox = () => {
  const styles = useActiveChartBoxStyles();

  return (
    <CardLayout
      variant="black"
      padding={0}
      borderRadius={1.5}
      border={`1px solid ${ComponentColors.BORDER_DEFAULT}`}
      sx={styles.container}
    >
      {/* Header */}
      <Box sx={styles.header}>
        <Box sx={styles.headerLeft}>
          <Icon
            path={ComponentIcons.CHAT}
            size={1}
            color={ComponentColors.TEXT_WHITE}
          />
          <Typography sx={styles.headerTitle}>
            {ComponentLabels.ACTIVE_CHATBOX}
          </Typography>
        </Box>
        <Box sx={styles.headerRight}>
          <Typography sx={styles.commentsCount}>
            {totalComments} {ComponentLabels.COMMENTS}
          </Typography>
          <Box sx={styles.separator} />
        </Box>
      </Box>

      {/* Content Feed */}
      <Box sx={styles.contentContainer}>
        {chatPosts.map((post, index) => (
          <Box key={post.id}>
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
                  <Typography sx={styles.upvoteCount}>
                    {post.upvotes}
                  </Typography>
                </Box>
                <Box sx={styles.voteContainer}>
                  <Icon
                    path={ComponentIcons.ARROW_DOWN}
                    size={0.9}
                    color={ComponentColors.TEXT_WHITE}
                  />
                  <Typography sx={styles.downvoteCount}>
                    {post.downvotes}
                  </Typography>
                </Box>
              </Box>
            </Box>
            {index < chatPosts.length - 1 && <Box sx={styles.separatorLine} />}
          </Box>
        ))}
      </Box>
    </CardLayout>
  );
};

export default ActiveChartBox;

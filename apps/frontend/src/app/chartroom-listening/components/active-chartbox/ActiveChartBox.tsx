import { Box } from '@mui/material';
import { chatPosts, totalComments } from '../../mock-data/active-chatbox';
import { CardLayout } from '../../../../components/card-layout';
import ActiveChartBoxHeader from './ActiveChartBoxHeader';
import ActiveChartBoxCard from './ActiveChartBoxCard';
import { useActiveChartBoxStyles } from './ActiveChartBox.styles';

const ActiveChartBox = () => {
  const styles = useActiveChartBoxStyles();

  return (
    <CardLayout variant="black" sx={styles.container}>
      <ActiveChartBoxHeader totalComments={totalComments} />

      <Box sx={styles.contentContainer}>
        {chatPosts.map((post, index) => (
          <ActiveChartBoxCard
            key={post.id}
            post={post}
            isLast={index === chatPosts.length - 1}
          />
        ))}
      </Box>
    </CardLayout>
  );
};

export default ActiveChartBox;

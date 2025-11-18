import { Box } from '@mui/material';
import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { chatPosts, totalComments } from '../../mock-data/active-chatbox';
import { CardLayout } from '../../../../components/card-layout';
import ActiveChartBoxHeader from './ActiveChartBoxHeader';
import ActiveChartBoxCard from './ActiveChartBoxCard';

const useActiveChartBoxStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '339px',
      height: '401px',
      backgroundColor: ComponentColors.BG_BLACK,
      minHeight: 0,
      padding: 0,
      borderRadius: theme.spacing(1.5),
      border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    contentContainer: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
    },
  };
};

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

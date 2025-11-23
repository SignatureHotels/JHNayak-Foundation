import { Box, useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { chatPosts, totalComments } from '../../mock-data/active-chatbox';
import { CardLayout } from '../../../../components/card-layout';
import ActiveChartBoxHeader from './ActiveChartBoxHeader';
import ActiveChartBoxCard from './ActiveChartBoxCard';

const useActiveChartBoxStyles = () => {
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

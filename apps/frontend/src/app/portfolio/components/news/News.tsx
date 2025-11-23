import { Box, Stack, Typography, useTheme } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import Icon from '@mdi/react';
import { mdiNewspaper } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import NewsCard from './NewsCard';
import { newsData } from '../../dummy-data/news-data';

const useNewsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      height: '100%',
    },
    headerStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    iconColor: themeColors.white,
    newsList: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.paddingTop(2),
    },
  };
};

const News = () => {
  const styles = useNewsStyles();

  return (
    <CardLayout height="100%">
      <Box sx={styles.container}>
        <Stack direction="row" sx={styles.headerStack}>
          <Icon path={mdiNewspaper} size={1} color={styles.iconColor} />
          <Typography variant="h3" color="whiteText">
            News
          </Typography>
        </Stack>
        <Box sx={styles.newsList}>
          {newsData.map((news) => (
            <NewsCard key={news.title} news={news} />
          ))}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default News;

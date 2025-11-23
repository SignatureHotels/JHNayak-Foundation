import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import Icon from '@mdi/react';
import { mdiNewspaper } from '@mdi/js';
import NewsCard from './NewsCard';
import { newsData } from '../../dummy-data/news-data';
import { useNewsStyles } from './News.styles';
import { NewsData } from '../../utils/types';

interface NewsProps {
  data?: NewsData[];
}

const News = ({ data = newsData }: NewsProps) => {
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
          {data.map((news) => (
            <NewsCard key={news.title} news={news} />
          ))}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default News;

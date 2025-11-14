import { Box, Stack, Typography } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import Icon from '@mdi/react';
import { mdiNewspaper } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import NewsCard from './NewsCard';
import { newsData } from '../../dummy-data/news-data';

const News = () => {
  return (
    <CardLayout height={'100%'}>
      <Box height={'100%'}>
        <Stack direction="row" alignItems="center" gap={1}>
          <Icon path={mdiNewspaper} size={1} color={themeColors.white} />
          <Typography variant="h3" color="whiteText">
            News
          </Typography>
        </Stack>
        <Box paddingTop={2} display="flex" flexDirection="column" gap={2}>
          {newsData.map((news) => (
            <NewsCard key={news.title} news={news} />
          ))}
        </Box>
      </Box>
    </CardLayout>
  );
};

export default News;

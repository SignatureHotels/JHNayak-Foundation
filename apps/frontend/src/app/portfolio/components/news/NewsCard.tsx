import Icon from '@mdi/react';
import { CardLayout } from '../../../../components/card-layout';
import { Box, Typography, useTheme } from '@mui/material';
import { mdiMinus, mdiTrendingDown, mdiTrendingUp } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { NewsData } from '../../utils/types';

const useNewsCardStyles = () => {
  const theme = useTheme();
  return {
    root: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing(2),
      width: '100%',
    },
    iconContainer: {
      width: theme.spacing(3.5),
    },
    textContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(1),
      width: `calc(100% - ${theme.spacing(3.5)})`,
    },
  };
};

interface NewsCardProps {
  news: NewsData;
}

const NewsCard = ({ news }: NewsCardProps) => {
  const styles = useNewsCardStyles();
  return (
    <CardLayout>
      <Box sx={styles.root}>
        <Box sx={styles.iconContainer}>
          <Icon
            path={
              news.trend === 'positive'
                ? mdiTrendingUp
                : news.trend === 'negative'
                ? mdiTrendingDown
                : mdiMinus
            }
            size={1}
            color={
              news.trend === 'positive'
                ? themeColors.green
                : news.trend === 'negative'
                ? themeColors.red
                : themeColors.white
            }
          />
        </Box>
        <Box>
          <Typography variant="body1" color="whiteText">
            {news.title}
          </Typography>
          <Typography variant="body2" color="whiteText" marginTop={0.5}>
            {news.source} - {news.date.toLocaleDateString()}
          </Typography>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default NewsCard;

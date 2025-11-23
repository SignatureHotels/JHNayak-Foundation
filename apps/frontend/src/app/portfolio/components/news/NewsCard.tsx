import Icon from '@mdi/react';
import { CardLayout } from '../../../../components/card-layout';
import { Box, Typography, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { mdiMinus, mdiTrendingDown, mdiTrendingUp } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { NewsData } from '../../utils/types';
import { formatShortDate } from '../../../../utils';

const useNewsCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignStart,
      width: '100%',
    },
    iconContainer: {
      width: theme.spacing(3.5),
    },
    textContainer: {
      ...commonStyles.flexColumnGap(1),
      width: `calc(100% - ${theme.spacing(3.5)})`,
    },
    sourceText: {
      ...commonStyles.mt(0.5),
    },
  };
};

const getIconPath = (trend: string) => {
  if (trend === 'positive') return mdiTrendingUp;
  if (trend === 'negative') return mdiTrendingDown;
  return mdiMinus;
};

const getIconColor = (trend: string) => {
  if (trend === 'positive') return themeColors.green;
  if (trend === 'negative') return themeColors.red;
  return themeColors.white;
};

interface NewsCardProps {
  news: NewsData;
}

const NewsCard = ({ news }: NewsCardProps) => {
  const styles = useNewsCardStyles();
  const iconPath = getIconPath(news.trend);
  const iconColor = getIconColor(news.trend);

  return (
    <CardLayout>
      <Box sx={styles.root}>
        <Box sx={styles.iconContainer}>
          <Icon path={iconPath} size={1} color={iconColor} />
        </Box>
        <Box sx={styles.textContainer}>
          <Typography variant="body1" color="whiteText">
            {news.title}
          </Typography>
          <Typography variant="body2" color="whiteText" sx={styles.sourceText}>
            {news.source} - {formatShortDate(news.date)}
          </Typography>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default NewsCard;

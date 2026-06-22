import React, { Fragment } from 'react';
import Icon from '@mdi/react';
import { CardLayout } from '../../../../components/card-layout';
import { Box, Stack, Typography, IconButton } from '@mui/material';
import {
  mdiMinus,
  mdiTrendingDown,
  mdiTrendingUp,
  mdiOpenInNew,
} from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { PortfolioStocksMarketNews } from '@ef-workspace/shared-utility';
import { formatShortDate } from '../../../../utils';
import { useNewsCardStyles } from './News.styles';
import { FadeWrapper } from '../../../../components/fade-wrapper';
import { useNavigate } from 'react-router';

// Helper function to map sentiment_label to trend
const mapSentimentToTrend = (
  sentimentLabel?: string
): 'positive' | 'negative' | 'neutral' => {
  if (!sentimentLabel) return 'neutral';
  const lower = sentimentLabel.toLowerCase();
  if (lower.includes('positive') || lower.includes('bullish')) {
    return 'positive';
  }
  if (lower.includes('negative') || lower.includes('bearish')) {
    return 'negative';
  }
  return 'neutral';
};

const getIconPath = (trend: 'positive' | 'negative' | 'neutral') => {
  if (trend === 'positive') return mdiTrendingUp;
  if (trend === 'negative') return mdiTrendingDown;
  return mdiMinus;
};

const getIconColor = (trend: 'positive' | 'negative' | 'neutral') => {
  if (trend === 'positive') return themeColors.green;
  if (trend === 'negative') return themeColors.red;
  return themeColors.white;
};

const urlRegex = /(https?:\/\/[^\s<>"']+)/g;
const trailingUrlPunctuationRegex = /[),.;:\]}]+$/;

const renderTextWithLinks = (
  text: string,
  linkStyles: ReturnType<typeof useNewsCardStyles>['descriptionLink']
) =>
  text.split(urlRegex).map((part, index) => {
    urlRegex.lastIndex = 0;
    if (!urlRegex.test(part)) {
      return <Fragment key={`${part}-${index}`}>{part}</Fragment>;
    }

    urlRegex.lastIndex = 0;
    const trailingPunctuation = part.match(trailingUrlPunctuationRegex)?.[0] || '';
    const url = trailingPunctuation
      ? part.slice(0, -trailingPunctuation.length)
      : part;

    return (
      <Fragment key={`${url}-${index}`}>
        <Box
          component="a"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
          sx={linkStyles}
        >
          {url}
        </Box>
        {trailingPunctuation}
      </Fragment>
    );
  });

interface NewsCardProps {
  news: PortfolioStocksMarketNews;
}

const NewsCard = ({ news }: NewsCardProps) => {
  const styles = useNewsCardStyles();
  const navigate = useNavigate();
  const trend = mapSentimentToTrend(news.sentiment_label);
  const iconPath = getIconPath(trend);
  const iconColor = getIconColor(trend);
  // API: published_date = COALESCE(published_at, fetched_at); created_at is ingest-oriented fallback
  const rawDate =
    (news.published_date && String(news.published_date).trim()) ||
    (news.created_at && String(news.created_at).trim()) ||
    '';
  const formattedDate = formatShortDate(rawDate);

  const handleOpenLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (news.url) {
      window.open(news.url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleNavigate = () => {
    const ticker = news.canonical_ticker || news.stock_symbol;
    if (ticker) {
      navigate(`/stock-analysis/insights?ticker=${encodeURIComponent(ticker)}`);
    }
  };

  const hasDescription = news.description && news.description.trim() !== '' && news.description !== news.headline;

  return (
    <CardLayout>
      <FadeWrapper timeout={150}>
        <Box sx={{ ...styles.root, cursor: 'pointer' }} onClick={handleNavigate}>
          <Box sx={styles.iconContainer}>
            <Icon path={iconPath} size={1} color={iconColor} />
          </Box>
          <Box sx={styles.textContainer}>
            <Stack direction="row" sx={styles.headlineRow} alignItems="flex-start">
              <Typography
                variant="body1"
                color="whiteText"
                sx={styles.headlineText}
              >
                {news.headline || ''}
              </Typography>
              <Typography
                variant="body2"
                color="textSecondary"
                sx={styles.headlineDate}
              >
                {formattedDate || '—'}
              </Typography>
            </Stack>
            {hasDescription && (
              <Typography
                variant="body2"
                sx={styles.description}
              >
                {renderTextWithLinks(news.description!, styles.descriptionLink)}
              </Typography>
            )}
            <Typography
              variant="body2"
              color="whiteText"
              sx={styles.sourceText}
            >
              {[news.source, news.canonical_ticker || news.stock_symbol]
                .filter(Boolean)
                .join(' · ')}
            </Typography>
          </Box>
          {news.url && (
            <IconButton
              onClick={handleOpenLink}
              size="small"
              sx={styles.linkButton}
              aria-label="Open news article"
            >
              <Icon
                path={mdiOpenInNew}
                size={1}
                color={styles.linkButtonColor}
              />
            </IconButton>
          )}
        </Box>
      </FadeWrapper>
    </CardLayout>
  );
};

export default NewsCard;

import React, { Fragment } from 'react';
import { Box, Typography } from '@mui/material';
import { EventData } from '../../utils/types';
import { formatShortDate } from '../../../../utils';
import { textContainsUrl } from '../../../../utils/news-feed';
import { useEventCardStyles } from './Events.styles';

interface EventCardProps {
  event: EventData;
}

const urlRegex = /(https?:\/\/[^\s<>"']+)/g;
const trailingUrlPunctuationRegex = /[),.;:\]}]+$/;

const renderTextWithLinks = (
  text: string,
  linkStyles: ReturnType<typeof useEventCardStyles>['descriptionLink']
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

const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const styles = useEventCardStyles();
  const isClickable = !!event.url;

  return (
    <Box
      component={isClickable ? 'a' : 'div'}
      href={isClickable ? event.url || undefined : undefined}
      target={isClickable ? '_blank' : undefined}
      rel={isClickable ? 'noopener noreferrer' : undefined}
      sx={{
        ...styles.eventItem,
        textDecoration: 'none',
        cursor: isClickable ? 'pointer' : 'default',
        '&:hover': {
          backgroundColor: isClickable ? 'rgba(255, 255, 255, 0.05)' : undefined,
        },
      }}
    >
      <Typography variant="body2" sx={styles.source}>
        {event.sourceIsLinkable && event.url ? (
          <Box
            component="a"
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(eventClick) => eventClick.stopPropagation()}
            sx={styles.descriptionLink}
          >
            {event.source}
          </Box>
        ) : (
          event.source
        )}
      </Typography>
      <Typography variant="body2" sx={styles.headline}>
        {textContainsUrl(event.headline)
          ? renderTextWithLinks(event.headline, styles.descriptionLink)
          : event.headline}
      </Typography>
      {event.description && (
        <Typography variant="body2" sx={styles.description}>
          {renderTextWithLinks(event.description, styles.descriptionLink)}
        </Typography>
      )}
      <Typography variant="body2" sx={styles.dateTime}>
        {formatShortDate(event.date)} {event.time}
      </Typography>
    </Box>
  );
};

export default EventCard;

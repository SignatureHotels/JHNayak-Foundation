import React, { Fragment, useMemo } from 'react';
import { Box, Typography, Tooltip } from '@mui/material';
import { formatShortDate } from '../../../../utils';
import Icon from '@mdi/react';
import { mdiNewspaperVariantOutline, mdiBullhornOutline, mdiCalendarOutline } from '@mdi/js';
import { COMPONENT_ICONS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { ChatroomStocksAlerts } from '@ef-workspace/shared-utility';
import { useAlertsCardStyles } from './Alerts.styles';

interface AlertsCardProps {
  alert: ChatroomStocksAlerts & { url?: string; summary_short?: string };
  onInfluencerClick?: (name: string) => void;
  isSelected?: boolean;
  onClick?: () => void;
}

const urlRegex = /(https?:\/\/[^\s<>"']+)/g;
const trailingUrlPunctuationRegex = /[),.;:\]}]+$/;

const renderTextWithLinks = (
  text: string,
  linkStyles: ReturnType<typeof useAlertsCardStyles>['descriptionLink']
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

// Determine icon type based on alert_type or severity
const getIconType = (
  alertType?: string,
  severity?: string
): 'exclamation' | 'trending' | 'news' | 'announcement' | 'event' => {
  const type = (alertType || '').toUpperCase();
  const sev = (severity || '').toLowerCase();

  // Use exclamation for critical/warning/error alerts
  if (
    type.includes('WARNING') ||
    type.includes('CRITICAL') ||
    type.includes('ERROR') ||
    type.includes('ALERT') ||
    sev === 'high' ||
    sev === 'critical'
  ) {
    return 'exclamation';
  }

  if (type === 'NEWS') {
    return 'news';
  }

  if (type === 'EVENT') {
    return 'event';
  }

  if (type === 'COMPANY_ANNOUNCEMENT') {
    return 'announcement';
  }

  // Default to trending for other alerts
  return 'trending';
};

const AlertsCard = ({ alert, onInfluencerClick, isSelected, onClick }: AlertsCardProps) => {
  const styles = useAlertsCardStyles();

  const iconType = useMemo(() => {
    return getIconType(alert.alert_type, alert.severity);
  }, [alert.alert_type, alert.severity]);

  const getIconPath = (type: 'exclamation' | 'trending' | 'news' | 'announcement' | 'event') => {
    if (type === 'exclamation') return COMPONENT_ICONS.ALERT;
    if (type === 'news') return mdiNewspaperVariantOutline;
    if (type === 'event') return mdiCalendarOutline;
    if (type === 'announcement') return mdiBullhornOutline;
    return COMPONENT_ICONS.TRENDING_UP;
  };

  // Use description from API, fallback to empty string
  const alertMessage = alert.description || '';

  // Detect Top Influencer alerts and extract name
  const influencerMatch = useMemo(() => {
    if (!alertMessage.startsWith('Top Influencer')) return null;
    const match = alertMessage.match(/^Top Influencer '(.+?)'/);
    if (match) {
      // Return name, stripping trailing dot if present
      return match[1].replace(/\.$/, '');
    }
    return null;
  }, [alertMessage]);

  /* isClickable is used for cursor style */
  const isClickable = !!(alert.url || (influencerMatch && onInfluencerClick));

  const handleClick = (e: React.MouseEvent) => {
    // Only select if it's an influencer alert
    if (influencerMatch && onClick) {
      onClick();
    }

    if (influencerMatch && onInfluencerClick) {
      // If it's a link (news), let the default behavior (opening link) happen unless we want to override.
      // For Top Influencer, we usually don't have a URL, so we trigger the callback.
      if (!alert.url) {
        e.preventDefault();
        onInfluencerClick(influencerMatch);
      }
    }
  };

  // Determine severity color
  const getSeverityColor = (severity?: string) => {
    const sev = (severity || '').toLowerCase();
    if (sev === 'high' || sev === 'critical') return themeColors.red;
    if (sev === 'medium') return themeColors.warning; // or orange
    if (sev === 'low') return themeColors.green;
    return themeColors.textSecondary;
  };

  const severityColor = getSeverityColor(alert.severity);
  const severityText = alert.severity || 'Medium'; // Default to Medium if missing

  const cardContent = (
    <Box
      component={alert.url ? 'a' : 'div'}
      href={alert.url}
      target={alert.url ? '_blank' : undefined}
      rel={alert.url ? 'noopener noreferrer' : undefined}
      onClick={handleClick}
      sx={{
        ...styles.alertItem,
        ...(isSelected && styles.selectedAlertItem),
        textDecoration: 'none',
        cursor: isClickable ? 'pointer' : 'default', // Only pointer if actionable
        transition: 'background-color 0.2s',
        '&:hover': {
          backgroundColor:
            isSelected || isClickable
              ? 'rgba(255, 255, 255, 0.08)'
              : 'transparent', // Hover effect only if selectable/clickable
        },
      }}
    >
      <Box sx={styles.alertIconCircle}>
        <Icon
          path={getIconPath(iconType)}
          size={0.75}
          color={themeColors.white}
        />
      </Box>
      <Box sx={styles.alertContent}>
        {alert.alert_type !== 'NEWS' && alert.alert_type !== 'EVENT' && (
          <Typography
            variant="caption"
            sx={{
              ...styles.alertSeverity,
              color: severityColor,
            }}
          >
            {severityText}
          </Typography>
        )}
        <Typography variant="body2" sx={styles.alertMessage}>
          {alertMessage}
        </Typography>
        {alert.summary_short && (
          <Typography variant="body2" sx={styles.description}>
            {renderTextWithLinks(alert.summary_short, styles.descriptionLink)}
          </Typography>
        )}
        {(alert.source || alert.alert_date) && (
          <Box sx={styles.alertFooter}>
            {alert.source && (
              <Typography variant="body2" sx={styles.alertSource}>
                {alert.source}
              </Typography>
            )}
            {alert.alert_date && (
              <Typography variant="body2" sx={styles.alertDate}>
                {formatShortDate(alert.alert_date)}
              </Typography>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );

  return influencerMatch ? (
    <Tooltip
      title="See related comments in Active Chatbox by clicking"
      placement="left"
      arrow
      disableInteractive
    >
      {cardContent}
    </Tooltip>
  ) : (
    cardContent
  );
};

export default AlertsCard;

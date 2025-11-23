import { mdiCircleSmall } from '@mdi/js';
import Icon from '@mdi/react';
import { Box, Stack, Typography } from '@mui/material';
import { AlertData } from '../../utils/types';
import { formatShortDate } from '../../../../utils';
import { useAlertsCardStyles } from './AlertsCard.styles';

interface AlertsCardProps {
  alert: AlertData;
}

const AlertsCard = ({ alert }: AlertsCardProps) => {
  const styles = useAlertsCardStyles();

  return (
    <Box sx={styles.root}>
      <Stack direction="row" sx={styles.headerStack}>
        <Typography variant="body2" color="textSecondary">
          {alert.source}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {formatShortDate(alert.date)}
        </Typography>
      </Stack>
      <Stack direction="row" sx={styles.titleStack}>
        <Box sx={styles.iconContainer}>
          <Icon path={mdiCircleSmall} color={styles.iconColor} size={1} />
        </Box>
        <Typography variant="body1" color="whiteText">
          {alert.title}
        </Typography>
      </Stack>
    </Box>
  );
};

export default AlertsCard;

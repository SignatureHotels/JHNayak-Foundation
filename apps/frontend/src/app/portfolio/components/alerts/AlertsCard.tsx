import { mdiCircleSmall } from '@mdi/js';
import Icon from '@mdi/react';
import { Box, Stack, Typography } from '@mui/material';
import { PortfolioStocksMarketAlerts } from '@ef-workspace/shared-utility';
import { formatShortDate } from '../../../../utils';
import { useAlertsCardStyles } from './Alerts.styles';
import { FadeWrapper } from '../../../../components/fade-wrapper';

interface AlertsCardProps {
  alert: PortfolioStocksMarketAlerts;
}

const AlertsCard = ({ alert }: AlertsCardProps) => {
  const styles = useAlertsCardStyles();
  const dateString = alert.alert_date || alert.created_at || '';

  return (
    <Box sx={styles.root}>
      <FadeWrapper timeout={150}>
        <Stack direction="row" sx={styles.headerStack}>
          <Typography variant="body2" color="textSecondary">
            {alert.stock_symbol || ''}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {formatShortDate(dateString)}
          </Typography>
        </Stack>
        <Stack direction="row" sx={styles.titleStack}>
          <Box sx={styles.iconContainer}>
            <Icon path={mdiCircleSmall} color={styles.iconColor} size={1} />
          </Box>
          <Typography variant="body1" color="whiteText">
            {alert.description || ''}
          </Typography>
        </Stack>
      </FadeWrapper>
    </Box>
  );
};

export default AlertsCard;

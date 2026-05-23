import { mdiCircleSmall } from '@mdi/js';
import Icon from '@mdi/react';
import { Box, Stack, Typography } from '@mui/material';
import { PortfolioStocksMarketAlerts } from '@ef-workspace/shared-utility';
import { formatShortDate } from '../../../../utils';
import { useAlertsCardStyles } from './Alerts.styles';
import { FadeWrapper } from '../../../../components/fade-wrapper';
import { useNavigate } from 'react-router';

interface AlertsCardProps {
  alert: PortfolioStocksMarketAlerts;
}

const AlertsCard = ({ alert }: AlertsCardProps) => {
  const styles = useAlertsCardStyles();
  const navigate = useNavigate();
  const dateString = alert.alert_date || alert.created_at || '';

  const handleClick = () => {
    const ticker = alert.canonical_ticker || alert.stock_symbol;
    if (ticker) {
      navigate(`/stock-analysis/insights?ticker=${encodeURIComponent(ticker)}`);
    }
  };

  return (
    <Box sx={{ ...styles.root, cursor: 'pointer' }} onClick={handleClick}>
      <FadeWrapper timeout={150}>
        <Stack direction="row" sx={styles.headerStack}>
          <Typography variant="body2" color="textSecondary">
            {alert.canonical_ticker || alert.stock_symbol || ''}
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

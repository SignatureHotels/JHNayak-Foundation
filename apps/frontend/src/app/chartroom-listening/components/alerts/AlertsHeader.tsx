import { Box, IconButton, ToggleButton, ToggleButtonGroup, Tooltip } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { mdiNewspaperVariantOutline, mdiFullscreen } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { useAlertsHeaderStyles } from './Alerts.styles';
import { AlertsCompactViewType } from '../../../../api-hooks/chatroom-listening/useChatroomStocksAlerts';

interface AlertsHeaderProps {
  selectedView: AlertsCompactViewType;
  onViewChange: (view: AlertsCompactViewType) => void;
  onOpenModal?: () => void;
}

const AlertsHeader = ({
  selectedView,
  onViewChange,
  onOpenModal,
}: AlertsHeaderProps) => {
  const styles = useAlertsHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Box sx={styles.headerLeft}>
        <Box sx={styles.alertIconContainer}>
          <Icon
            path={
              selectedView === 'alerts'
                ? COMPONENT_ICONS.ALERT
                : mdiNewspaperVariantOutline
            }
            size={0.9}
            color={themeColors.white}
          />
        </Box>
        <ToggleButtonGroup
          value={selectedView}
          exclusive
          onChange={(_event, value: AlertsCompactViewType | null) => {
            if (value) onViewChange(value);
          }}
          sx={styles.compactTabGroup}
          size="small"
        >
          <ToggleButton value="news-events" sx={styles.compactTabButton}>
            News & Events
          </ToggleButton>
          <ToggleButton value="alerts" sx={styles.compactTabButton}>
            Alerts
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>
      <Box sx={styles.headerRight}>
        {onOpenModal && (
          <Tooltip title="Open full screen">
            <IconButton size="small" sx={styles.headerIconButton} onClick={onOpenModal}>
              <Icon path={mdiFullscreen} size={0.75} />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </Box>
  );
};

export default AlertsHeader;

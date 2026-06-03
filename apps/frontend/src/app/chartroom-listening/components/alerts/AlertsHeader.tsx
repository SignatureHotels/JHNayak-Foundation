import { useState } from 'react';
import { Box, IconButton, Menu, MenuItem, Tooltip, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { mdiMenuDown, mdiNewspaperVariantOutline, mdiBullhornOutline, mdiFullscreen } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { useAlertsHeaderStyles } from './Alerts.styles';
import { AlertsViewType } from '../../../../api-hooks/chatroom-listening/useChatroomStocksAlerts';

interface AlertsHeaderProps {
  totalAlerts: number;
  selectedView: AlertsViewType;
  onViewChange: (view: AlertsViewType) => void;
  onOpenModal?: () => void;
}

const AlertsHeader = ({
  totalAlerts,
  selectedView,
  onViewChange,
  onOpenModal,
}: AlertsHeaderProps) => {
  const styles = useAlertsHeaderStyles();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (view: AlertsViewType) => {
    onViewChange(view);
    handleClose();
  };

  const getViewLabel = (view: AlertsViewType) => {
    switch (view) {
      case 'announcements': return 'Announcements';
      case 'news': return 'News';
      case 'alerts': return 'Alerts';
      case 'all': default: return `${COMPONENT_LABELS.ALERT} & News`;
    }
  };

  const getCountLabel = (view: AlertsViewType) => {
    switch (view) {
      /** Short label so “{n} …” fits in the header beside the title. */
      case 'announcements': return 'Annonce';
      case 'news': return 'News';
      case 'alerts': return 'Alerts';
      case 'all': default: return `${COMPONENT_LABELS.ALERTS} & News`;
    }
  };

  const getHeaderIcon = (view: AlertsViewType) => {
    switch (view) {
      case 'announcements': return mdiBullhornOutline;
      case 'news': return mdiNewspaperVariantOutline;
      case 'alerts': return COMPONENT_ICONS.ALERT;
      default: return COMPONENT_ICONS.ALERT;
    }
  };

  return (
    <Box sx={styles.header}>
      <Box sx={styles.headerLeft}>
        <Box sx={styles.alertIconContainer}>
          <Icon
            path={getHeaderIcon(selectedView)}
            size={0.9}
            color={themeColors.white}
          />
        </Box>
        <Box sx={styles.headerTitleContainer} onClick={handleClick}>
          <Typography variant="body2" sx={styles.headerTitle}>
            {getViewLabel(selectedView)}
          </Typography>
          <Box sx={styles.dropdownIcon}>
            <Icon path={mdiMenuDown} size={0.8} color={themeColors.white} />
          </Box>
        </Box>
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          slotProps={{
            paper: {
              sx: styles.menuPaper
            }
          }}
        >
          {selectedView !== 'news' && (
            <MenuItem onClick={() => handleSelect('news')}>News</MenuItem>
          )}
          {selectedView !== 'alerts' && (
            <MenuItem onClick={() => handleSelect('alerts')}>Alerts</MenuItem>
          )}
          {selectedView !== 'announcements' && (
            <MenuItem onClick={() => handleSelect('announcements')}>Announcements</MenuItem>
          )}
        </Menu>
      </Box>
      <Box sx={styles.headerRight}>
        <Typography variant="body2" sx={styles.alertsCount}>
          {totalAlerts} {getCountLabel(selectedView)}
        </Typography>
        <Box sx={styles.separator} />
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

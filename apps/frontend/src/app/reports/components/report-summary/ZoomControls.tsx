import { Box, Button, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { mdiMagnifyMinus, mdiMagnifyPlus } from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { useZoomControlsStyles } from './ReportSummary.styles';

interface ZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomLevelClick: () => void;
}

const ZoomControls = ({
  zoom,
  onZoomIn,
  onZoomOut,
  onZoomLevelClick,
}: ZoomControlsProps) => {
  const styles = useZoomControlsStyles();

  return (
    <Box sx={styles.container}>
      <IconButton
        sx={styles.zoomButton}
        onClick={onZoomOut}
        disabled={zoom <= 50}
      >
        <Icon
          path={mdiMagnifyMinus}
          size={0.9}
          color={themeColors.white}
        />
      </IconButton>
      <Button sx={styles.zoomLevelButton} onClick={onZoomLevelClick}>
        {zoom}%
      </Button>
      <IconButton
        sx={styles.zoomButton}
        onClick={onZoomIn}
        disabled={zoom >= 200}
      >
        <Icon
          path={mdiMagnifyPlus}
          size={0.9}
          color={themeColors.white}
        />
      </IconButton>
    </Box>
  );
};

export default ZoomControls;


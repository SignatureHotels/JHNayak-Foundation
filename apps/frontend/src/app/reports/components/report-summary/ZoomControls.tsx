import { Box, Button, IconButton, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { mdiMagnifyMinus, mdiMagnifyPlus } from '@mdi/js';
import { ComponentColors } from '../../utils/constants';

interface ZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomLevelClick: () => void;
}

const useZoomControlsStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(0.5),
    },
    zoomButton: {
      minWidth: 'auto',
      padding: theme.spacing(0.5),
      backgroundColor: 'transparent',
      color: ComponentColors.TEXT_WHITE,
      borderRadius: theme.spacing(0.5),
      border: 'none',
      cursor: 'pointer',
      '&:hover:not(:disabled)': {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
      },
      '&:disabled': {
        opacity: 0.5,
        cursor: 'not-allowed',
      },
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
      },
    },
    zoomLevelButton: {
      minWidth: '40px',
      height: '28px',
      padding: theme.spacing(0.5, 0.75),
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      color: ComponentColors.TEXT_WHITE,
      fontSize: '12px',
      fontWeight: 400,
      borderRadius: theme.spacing(0.5),
      border: 'none',
      cursor: 'pointer',
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
      },
    },
  };
};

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
          color={ComponentColors.TEXT_WHITE}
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
          color={ComponentColors.TEXT_WHITE}
        />
      </IconButton>
    </Box>
  );
};

export default ZoomControls;


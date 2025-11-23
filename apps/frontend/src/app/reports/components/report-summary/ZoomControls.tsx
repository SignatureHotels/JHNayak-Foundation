import { Box, Button, IconButton, useTheme } from '@mui/material';
import { alpha } from '@mui/material';
import Icon from '@mdi/react';
import { mdiMagnifyMinus, mdiMagnifyPlus } from '@mdi/js';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

interface ZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomLevelClick: () => void;
}

const useZoomControlsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    zoomButton: {
      minWidth: 'auto',
      ...commonStyles.padding(0.5),
      backgroundColor: 'transparent',
      color: themeColors.white,
      ...commonStyles.borderRadius(0.5),
      border: 'none',
      cursor: 'pointer',
      '&:hover:not(:disabled)': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
      '&:disabled': {
        opacity: 0.5,
        cursor: 'not-allowed',
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    zoomLevelButton: {
      minWidth: '40px',
      height: '28px',
      ...commonStyles.paddingX(0.75),
      ...commonStyles.paddingY(0.5),
      backgroundColor: alpha(themeColors.white, 0.1),
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight,
      ...commonStyles.borderRadius(0.5),
      border: 'none',
      cursor: 'pointer',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.15),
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


import { Box, IconButton, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import {
  mdiFitToScreen,
  mdiRotateRight,
  mdiDownload,
  mdiPrinter,
  mdiDotsVertical,
} from '@mdi/js';
import { ComponentColors } from '../../utils/constants';

interface ToolbarActionsProps {
  onFitToScreen?: () => void;
  onRotate?: () => void;
  onDownload?: () => void;
  onPrint?: () => void;
  onMoreOptions?: () => void;
}

const useToolbarActionsStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(0.5),
      flexShrink: 0,
    },
    separator: {
      width: '1px',
      height: '20px',
      backgroundColor: ComponentColors.BORDER_DEFAULT,
      margin: `0 ${theme.spacing(1)}`,
    },
    iconButton: {
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      color: ComponentColors.TEXT_WHITE,
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
      },
      '& svg': {
        color: ComponentColors.TEXT_WHITE,
      },
    },
  };
};

const ToolbarActions = ({
  onFitToScreen,
  onRotate,
  onDownload,
  onPrint,
  onMoreOptions,
}: ToolbarActionsProps) => {
  const styles = useToolbarActionsStyles();

  return (
    <Box sx={styles.container}>
      <IconButton sx={styles.iconButton} onClick={onFitToScreen}>
        <Icon
          path={mdiFitToScreen}
          size={0.9}
          color={ComponentColors.TEXT_WHITE}
        />
      </IconButton>
      <IconButton sx={styles.iconButton} onClick={onRotate}>
        <Icon
          path={mdiRotateRight}
          size={0.9}
          color={ComponentColors.TEXT_WHITE}
        />
      </IconButton>
      <Box sx={styles.separator} />
      <IconButton sx={styles.iconButton} onClick={onDownload}>
        <Icon path={mdiDownload} size={0.9} color={ComponentColors.TEXT_WHITE} />
      </IconButton>
      <IconButton sx={styles.iconButton} onClick={onPrint}>
        <Icon path={mdiPrinter} size={0.9} color={ComponentColors.TEXT_WHITE} />
      </IconButton>
      <IconButton sx={styles.iconButton} onClick={onMoreOptions}>
        <Icon
          path={mdiDotsVertical}
          size={0.9}
          color={ComponentColors.TEXT_WHITE}
        />
      </IconButton>
    </Box>
  );
};

export default ToolbarActions;


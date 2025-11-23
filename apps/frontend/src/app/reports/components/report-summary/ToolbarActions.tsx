import { Box, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import {
  mdiFitToScreen,
  mdiRotateRight,
  mdiDownload,
  mdiPrinter,
  mdiDotsVertical,
} from '@mdi/js';
import { themeColors } from '../../../../theme/palette';
import { useToolbarActionsStyles } from './ToolbarActions.styles';

interface ToolbarActionsProps {
  onFitToScreen?: () => void;
  onRotate?: () => void;
  onDownload?: () => void;
  onPrint?: () => void;
  onMoreOptions?: () => void;
}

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
          color={themeColors.white}
        />
      </IconButton>
      <IconButton sx={styles.iconButton} onClick={onRotate}>
        <Icon
          path={mdiRotateRight}
          size={0.9}
          color={themeColors.white}
        />
      </IconButton>
      <Box sx={styles.separator} />
      <IconButton sx={styles.iconButton} onClick={onDownload}>
        <Icon path={mdiDownload} size={0.9} color={themeColors.white} />
      </IconButton>
      <IconButton sx={styles.iconButton} onClick={onPrint}>
        <Icon path={mdiPrinter} size={0.9} color={themeColors.white} />
      </IconButton>
      <IconButton sx={styles.iconButton} onClick={onMoreOptions}>
        <Icon
          path={mdiDotsVertical}
          size={0.9}
          color={themeColors.white}
        />
      </IconButton>
    </Box>
  );
};

export default ToolbarActions;


import { Box, IconButton, useTheme } from '@mui/material';
import { alpha } from '@mui/material';
import Icon from '@mdi/react';
import {
  mdiFitToScreen,
  mdiRotateRight,
  mdiDownload,
  mdiPrinter,
  mdiDotsVertical,
} from '@mdi/js';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

interface ToolbarActionsProps {
  onFitToScreen?: () => void;
  onRotate?: () => void;
  onDownload?: () => void;
  onPrint?: () => void;
  onMoreOptions?: () => void;
}

const useToolbarActionsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
    },
    separator: {
      width: '1px',
      height: '20px',
      backgroundColor: COMPONENT_COLORS.BORDER_DEFAULT,
      ...commonStyles.mx(1),
    },
    iconButton: {
      ...commonStyles.padding(0.5),
      minWidth: 'auto',
      color: themeColors.white,
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
      },
      '& svg': {
        color: themeColors.white,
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


import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useToolbarActionsStyles = () => {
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


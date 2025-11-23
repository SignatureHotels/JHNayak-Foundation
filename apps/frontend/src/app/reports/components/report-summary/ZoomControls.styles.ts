import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useZoomControlsStyles = () => {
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
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
      ...commonStyles.borderRadius(0.5),
      border: 'none',
      cursor: 'pointer',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.15),
      },
    },
  };
};


import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const usePageNavigationStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    separator: {
      width: '1px',
      height: '20px',
      backgroundColor: COMPONENT_COLORS.BORDER_DEFAULT,
      ...commonStyles.mx(1),
    },
    pageButton: {
      minWidth: '28px',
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
      '&:hover:not(:disabled)': {
        backgroundColor: alpha(themeColors.white, 0.15),
      },
      '&:disabled': {
        opacity: 0.5,
        cursor: 'not-allowed',
      },
    },
    pageText: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
      ...commonStyles.mx(0.5),
    },
  };
};


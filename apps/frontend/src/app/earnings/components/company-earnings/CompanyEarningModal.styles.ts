import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCompanyEarningModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    dialog: {
      '& .MuiBackdrop-root': {
        ...commonStyles.backgroundColor(alpha(themeColors.black, 0.94)),
      },
      '& .MuiDialog-container': {
        justifyContent: 'flex-end',
        alignItems: 'stretch',
      },
    },
    dialogPaper: {
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      width: '600px',
      maxWidth: '600px',
      height: '100vh',
      maxHeight: '100vh',
      margin: 0,
      borderRadius: 0,
      borderLeft: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    content: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(3),
      ...commonStyles.flexColumnGap(0),
      overflowY: 'auto',
      height: '100%',
    },
    separator: {
      width: '100%',
      height: '1px',
      backgroundImage: `repeating-linear-gradient(to right, ${alpha(
        themeColors.lightBlue,
        0.5
      )} 0px, ${alpha(
        themeColors.lightBlue,
        0.5
      )} 2px, transparent 2px, transparent 4px)`,
      ...commonStyles.my(2),
    },
    watchButtonContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1),
    },
    watchButton: {
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN),
      color: themeColors.white,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight as number,
      border: 'none',
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      justifyContent: 'center',
      '&:hover': {
        ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN_HOVER),
      },
    },
    aiChip: {
      ...commonStyles.backgroundColor(themeColors.white),
      color: COMPONENT_COLORS.BUTTON_CYAN,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      height: '24px',
      fontWeight: theme.typography.button.fontWeight as number,
      '& .MuiChip-label': {
        ...commonStyles.paddingX(1),
        ...commonStyles.paddingY(0),
      },
    },
  };
};


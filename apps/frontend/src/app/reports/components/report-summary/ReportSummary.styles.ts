import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useReportSummaryStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: 'calc(100vh - 105px)',
      ...commonStyles.flexColumnGap(0),
      backgroundColor: themeColors.grey1,
      overflow: 'hidden',
    },
    content: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-start',
      width: '100%',
      height: '100%',
      flex: 1,
      overflow: 'hidden', // Changed to hidden to let iframe handle scrolling
      ...commonStyles.padding(0),
    },
  };
};

export const useSummaryHeaderStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1),
      ...commonStyles.backgroundColor(themeColors.grey1),
      borderBottom: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      width: '100%',
      ...commonStyles.mt(0),
    },
    middleSection: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      justifyContent: 'center',
    },
  };
};

export const useDocumentTitleSectionStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
    },
    menuIcon: {
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.8,
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    title: {
      color: themeColors.white,
      // fontSie, fontFamily, and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
    },
  };
};

export const usePageNavigationStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    separator: {
      width: theme.spacing(0.125), // 1px
      height: theme.spacing(2.5), // 20px
      backgroundColor: COMPONENT_COLORS.BORDER_DEFAULT,
      ...commonStyles.mx(1),
    },
    pageButton: {
      minWidth: theme.spacing(3.5), // 28px
      height: theme.spacing(3.5), // 28px
      ...commonStyles.paddingX(0.75),
      ...commonStyles.paddingY(0.5),
      backgroundColor: alpha(themeColors.white, 0.1),
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography (for button text)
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
      // fontSize, fontFamily, and fontWeight handled by Typography variant="caption"
      ...commonStyles.mx(0.5),
    },
  };
};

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
      minWidth: theme.spacing(5), // 40px
      height: theme.spacing(3.5), // 28px
      ...commonStyles.paddingX(0.75),
      ...commonStyles.paddingY(0.5),
      backgroundColor: alpha(themeColors.white, 0.1),
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography (for button text)
      ...commonStyles.borderRadius(0.5),
      border: 'none',
      cursor: 'pointer',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.15),
      },
    },
  };
};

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
      width: theme.spacing(0.125), // 1px
      height: theme.spacing(2.5), // 20px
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

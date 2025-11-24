import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useReportSummaryStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      minHeight: '400px',
      ...commonStyles.flexColumnGap(0),
    },
    content: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-start',
      width: '100%',
      flex: 1,
      overflow: 'auto',
      ...commonStyles.padding(2),
    },
    imageContainer: {
      width: '80%',
      maxWidth: '900px',
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      backgroundColor: alpha(themeColors.white, 0.02),
      ...commonStyles.borderRadius(0.5),
      ...commonStyles.padding(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    image: {
      width: '100%',
      height: 'auto',
      objectFit: 'contain',
      display: 'block',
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
      width: '98%',
      ...commonStyles.mt(2),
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
  const theme = useTheme();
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
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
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

export const useToolbarActionsStyles = () => {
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

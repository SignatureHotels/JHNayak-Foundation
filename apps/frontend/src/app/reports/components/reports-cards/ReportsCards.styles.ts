import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useReportsCardsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(1),
      width: theme.spacing(40), // 320px
      maxWidth: theme.spacing(40), // 320px
      flexShrink: 0,
      overflow: 'hidden',
      boxSizing: 'border-box' as const,
    },
  };
};

export const useCompanyCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: theme.spacing(40), // 320px
      flexShrink: 0,
      maxWidth: theme.spacing(40), // 320px
      overflow: 'hidden',
    },
    companySection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    iconContainer: {
      width: theme.spacing(6),
      height: theme.spacing(6),
      borderRadius: '50%',
      backgroundColor: themeColors.white,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexShrink: 0,
      padding: theme.spacing(0.25),
    },
    iconSquare: {
      width: theme.spacing(4.5),
      height: theme.spacing(4.5),
      ...commonStyles.borderRadius(0.5),
      backgroundColor: COMPONENT_COLORS.ICON_BG_BLUE,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    iconDiamond: {
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      backgroundColor: themeColors.red,
      transform: 'rotate(45deg)',
    },
    companyInfo: {
      ...commonStyles.flexColumnGap(0.5),
    },
    companyName: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight as number,
      lineHeight: 1.25,
    },
    stockPrice: {
      color: alpha(themeColors.white, 0.7),
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
    },
  };
};

export const useReportCategoryCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: theme.spacing(40), // 320px
      flexShrink: 0,
      maxWidth: theme.spacing(40), // 320px
      overflow: 'hidden',
    },
    activeContainer: {
      border: `1px solid ${COMPONENT_COLORS.ACTIVE_BORDER}`,
      backgroundColor: COMPONENT_COLORS.ACTIVE_BG,
    },
    cardContent: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      backgroundColor: 'transparent',
      cursor: 'pointer',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
      },
    },
    reportItemHeader: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      minWidth: 0,
      boxSizing: 'border-box' as const,
    },
    getReportIcon: (iconColor: string) => ({
      width: theme.spacing(4),
      height: theme.spacing(4),
      borderRadius: '50%',
      backgroundColor: iconColor,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexShrink: 0,
    }),
    reportIconText: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="caption"
      lineHeight: 1,
    },
    reportLabel: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
      flex: 1,
      textAlign: 'left' as const,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap' as const,
    },
    activeReportLabel: {
      color: COMPONENT_COLORS.ACTIVE_TEXT,
      fontWeight: 'bold',
    },
    getExpandIcon: (isExpanded: boolean) => ({
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      transform: isExpanded ? 'rotate(0deg)' : 'rotate(180deg)',
      transition: 'transform 0.2s ease',
      flexShrink: 0,
      marginLeft: 'auto',
      '& svg': {
        color: themeColors.white,
      },
    }),
    subItemsContainer: {
      ...commonStyles.flexColumnGap(0.75),
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingBottom(1.5),
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
    },
    subItem: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.paddingX(1.25),
      ...commonStyles.paddingY(0.75),
      cursor: 'pointer',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      ...commonStyles.borderRadius(0.75),
      backgroundColor: alpha(themeColors.white, 0.02),
      border: `1px solid ${alpha(themeColors.white, 0.05)}`,
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.08),
        border: `1px solid ${alpha(themeColors.white, 0.15)}`,
      },
    },
    subItemArrow: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexShrink: 0,
      opacity: 0.6,
      '& svg': {
        color: themeColors.white,
      },
    },
    subItemLabel: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="body2"
      lineHeight: 1.5,
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap' as const,
    },
    subItemActions: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      opacity: 0,
      transition: 'opacity 0.2s ease',
      '.sub-item:hover &': {
        opacity: 1,
      },
    },
    actionButton: {
      color: alpha(themeColors.white, 0.7),
      padding: 0.5,
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
        color: themeColors.white,
      },
    },
    deleteMenuButton: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      cursor: 'pointer',
      color: themeColors.red,
      transition: 'background-color 0.2s ease',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
      },
    },
    confirmationModal: {
      position: 'absolute' as const,
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: 400,
      backgroundColor: '#1E1E1E',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: 24,
      p: 4,
      borderRadius: 2,
      ...commonStyles.flexColumnGap(3),
    },
    modalHeader: {
      color: themeColors.white,
      fontWeight: 'bold',
    },
    modalBody: {
      color: alpha(themeColors.white, 0.7),
    },
    modalFooter: {
      ...commonStyles.flexRowGap(2),
      justifyContent: 'flex-end',
      marginTop: 2,
    },
    cancelButton: {
      color: themeColors.white,
      borderColor: alpha(themeColors.white, 0.3),
      '&:hover': {
        borderColor: themeColors.white,
        backgroundColor: alpha(themeColors.white, 0.05),
      },
    },
    deleteButton: {
      backgroundColor: themeColors.red,
      color: themeColors.white,
      '&:hover': {
        backgroundColor: alpha(themeColors.red, 0.8),
      },
    },
  };
};

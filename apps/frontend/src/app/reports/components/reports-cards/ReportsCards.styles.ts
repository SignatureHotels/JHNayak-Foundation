import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useReportsCardsStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(1),
      width: '320px',
      maxWidth: '320px',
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
      width: '320px',
      flexShrink: 0,
      maxWidth: '320px',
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
      fontSize: theme.typography.h4.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h4.fontWeight as number,
      lineHeight: 1.25,
    },
    stockPrice: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      lineHeight: 1.5,
    },
  };
};

export const useReportCategoryCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '320px',
      flexShrink: 0,
      maxWidth: '320px',
      overflow: 'hidden',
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
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight as number,
      lineHeight: 1,
    },
    reportLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      lineHeight: 1.5,
      flex: 1,
      textAlign: 'left' as const,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap' as const,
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
      ...commonStyles.flexColumnGap(1),
      ...commonStyles.mt(1.5),
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
    },
    subItem: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.paddingX(1.5),
      ...commonStyles.paddingY(1),
      cursor: 'pointer',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      ...commonStyles.borderRadius(0.75),
      backgroundColor: alpha(themeColors.white, 0.03),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.05),
        border: `1px solid ${alpha(themeColors.white, 0.15)}`,
      },
    },
    subItemArrow: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexShrink: 0,
      '& svg': {
        color: themeColors.white,
      },
    },
    subItemLabel: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      lineHeight: 1.5,
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap' as const,
    },
  };
};

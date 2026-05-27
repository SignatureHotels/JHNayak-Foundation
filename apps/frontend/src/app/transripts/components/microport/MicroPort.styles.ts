import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useMicroPortStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      width: '360px',
      flexShrink: 0,
      height: '100%', // Match Summary container height
      // minHeight: '600px',
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BG_GREY1),
    },
    headerCard: {
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BG_GREY2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1),
      cursor: 'default',
    },
    headerContent: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    companyIcon: {
      width: theme.spacing(6),
      height: theme.spacing(6),
      borderRadius: '50%',
      backgroundColor: COMPONENT_COLORS.TEXT_WHITE,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexShrink: 0,
    },
    iconInner: {
      width: theme.spacing(4.5),
      height: theme.spacing(4.5),
      borderRadius: '50%',
      backgroundColor: COMPONENT_COLORS.BG_GREY1,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    iconSquare: {
      width: theme.spacing(3),
      height: theme.spacing(3),
      backgroundColor: COMPONENT_COLORS.Q3_COLOR,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.borderRadius(0.5),
    },
    iconDiamond: {
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      backgroundColor: COMPONENT_COLORS.PRICE_RED,
      transform: 'rotate(45deg)',
    },
    headerText: {
      ...commonStyles.flexColumnGap(0.5),
      minWidth: 0,
      flex: 1,
    },
    companyName: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.h5.fontSize as string,
      fontFamily: theme.typography.fontFamily as string,
      fontWeight: theme.typography.h5.fontWeight as number,
      lineHeight: 1.25,
      wordBreak: 'break-word' as const,
      overflowWrap: 'anywhere' as const,
    },
    companyPrice: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily as string,
      fontWeight: theme.typography.body2.fontWeight as number,
      lineHeight: 1.5,
    },
    reportsList: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      overflowY: 'auto',
      ...commonStyles.paddingRight(0.5), // Space for scrollbar
      '&::-webkit-scrollbar': {
        width: '4px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        background: alpha(COMPONENT_COLORS.TEXT_WHITE, 0.2),
        borderRadius: '2px',
      },
      '&::-webkit-scrollbar-thumb:hover': {
        background: alpha(COMPONENT_COLORS.TEXT_WHITE, 0.4),
      },
    },
  };
};

export const useMicroPortCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    getReportCard: (isSelected: boolean) => ({
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BG_GREY2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1),
      cursor: 'pointer',
      minHeight: '100px',
      display: 'flex',
      alignItems: 'flex-start',
      border: isSelected
        ? `1px solid ${COMPONENT_COLORS.SELECTED_BORDER}`
        : `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      '&:hover': {
        border: `1px solid ${COMPONENT_COLORS.BORDER_HOVER}`,
      },
    }),
    reportContent: {
      ...commonStyles.flexRowGap(2),
      alignItems: 'flex-start',
      width: '100%',
      position: 'relative' as const,
    },
    getQuarterIcon: (color: string) => ({
      width: theme.spacing(5),
      height: theme.spacing(5),
      borderRadius: '50%',
      backgroundColor: color,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flexShrink: 0,
    }),
    quarterText: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily as string,
      fontWeight: theme.typography.h6.fontWeight as number,
      lineHeight: 1,
    },
    reportText: {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-start',
      gap: theme.spacing(0.5),
      flex: 1,
      minWidth: 0,
      paddingRight: theme.spacing(3),
    },
    getReportTitle: (isSelected: boolean) => ({
      color: isSelected
        ? COMPONENT_COLORS.SELECTED_TEXT
        : COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily as string,
      fontWeight: theme.typography.button.fontWeight as number,
      lineHeight: 1.5,
      wordBreak: 'break-word' as const,
      overflowWrap: 'anywhere' as const,
      whiteSpace: 'normal' as const,
      display: '-webkit-box',
      WebkitLineClamp: 2,
      WebkitBoxOrient: 'vertical' as const,
      overflow: 'hidden',
    }),
    reportDate: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily as string,
      fontWeight: theme.typography.caption.fontWeight as number,
      lineHeight: 1.5,
      flexShrink: 0,
      display: 'block',
      marginTop: theme.spacing(0.25),
    },
    cardActions: {
      position: 'absolute' as const,
      top: theme.spacing(-0.75),
      right: theme.spacing(-0.75),
      flexShrink: 0,
    },
    menuButton: {
      width: theme.spacing(3),
      height: theme.spacing(3),
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      backgroundColor: 'transparent',
      '&:hover': {
        color: COMPONENT_COLORS.TEXT_WHITE,
        backgroundColor: alpha(COMPONENT_COLORS.TEXT_WHITE, 0.08),
      },
    },
    menuPaper: {
      backgroundColor: COMPONENT_COLORS.BG_GREY2,
      color: COMPONENT_COLORS.TEXT_WHITE,
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      borderRadius: theme.spacing(1),
      minWidth: theme.spacing(15),
      boxShadow: `0 10px 30px ${alpha('#000', 0.45)}`,
    },
    menuItem: {
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily as string,
      fontWeight: theme.typography.button.fontWeight as number,
      color: COMPONENT_COLORS.TEXT_WHITE,
      '&:hover': {
        backgroundColor: alpha(COMPONENT_COLORS.SELECTED_BORDER, 0.16),
      },
      '&.Mui-selected': {
        color: COMPONENT_COLORS.SELECTED_TEXT,
        backgroundColor: alpha(COMPONENT_COLORS.SELECTED_BORDER, 0.2),
      },
      '&.Mui-selected:hover': {
        backgroundColor: alpha(COMPONENT_COLORS.SELECTED_BORDER, 0.28),
      },
    },
  };
};

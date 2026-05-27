import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useSummaryStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      minWidth: 0,
      height: '100%',
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BG_GREY1),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.padding(3),
      overflow: 'hidden',
    },
    emptyState: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      minHeight: '400px',
    },
    emptyText: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
  };
};

export const useSummaryContentStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    contentSection: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      '&::-webkit-scrollbar': {
        width: '6px',
      },
      '&::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        background: COMPONENT_COLORS.TEXT_WHITE,
        borderRadius: '3px',
      },
      '&::-webkit-scrollbar-thumb:hover': {
        background: alpha(COMPONENT_COLORS.TEXT_WHITE, 0.8),
      },
    },
    summaryContent: {
      ...commonStyles.flexColumnGap(4),
      ...commonStyles.paddingTop(1),
    },
    emptyContent: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      minHeight: '200px',
    },
    emptyText: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
  };
};

export const useSummarySectionStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    section: {
      ...commonStyles.flexColumnGap(2),
    },
    sectionHeading: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.h6.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight as number,
      lineHeight: 1.5,
      ...commonStyles.mb(0.5),
    },
    pointsList: {
      ...commonStyles.flexColumnGap(1.5),
    },
    detailsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
      gap: theme.spacing(1.25),
    },
    detailItem: {
      padding: theme.spacing(1.25, 1.5),
      borderRadius: theme.spacing(0.75),
      backgroundColor: alpha(COMPONENT_COLORS.TEXT_WHITE, 0.04),
      border: `1px solid ${alpha(COMPONENT_COLORS.TEXT_WHITE, 0.08)}`,
      minWidth: 0,
    },
    detailLabel: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
      lineHeight: 1.4,
      textTransform: 'uppercase' as const,
      letterSpacing: 0,
      marginBottom: theme.spacing(0.5),
    },
    detailValue: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      lineHeight: 1.5,
      overflowWrap: 'anywhere' as const,
    },
  };
};

export const usePointItemStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    pointItem: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignStart,
    },
    bullet: {
      width: theme.spacing(0.75),
      height: theme.spacing(0.75),
      borderRadius: '50%',
      backgroundColor: COMPONENT_COLORS.TEXT_WHITE,
      ...commonStyles.mt(1),
      flexShrink: 0,
    },
    pointText: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
      lineHeight: 1.6,
      flex: 1,
      whiteSpace: 'pre-line' as const,
    },
  };
};

export const useTabsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    tabsSection: {
      ...commonStyles.flexRowGap(2),
      flexShrink: 0,
    },
    getTab: (isActive: boolean) => ({
      ...commonStyles.paddingY(0.75),
      ...commonStyles.paddingX(1.5),
      cursor: 'pointer',
      ...commonStyles.borderRadius(0.5),
      backgroundColor: isActive
        ? alpha(themeColors.lightBlue, 0.15)
        : 'transparent',
      border: isActive
        ? `1px solid ${COMPONENT_COLORS.ICON_PRIMARY}`
        : '1px solid transparent',
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      transition: 'all 0.2s ease',
      '&:hover': {
        backgroundColor: isActive
          ? alpha(themeColors.lightBlue, 0.15)
          : alpha(themeColors.white, 0.05),
      },
    }),
    getTabText: (isActive: boolean) => ({
      color: COMPONENT_COLORS.ICON_PRIMARY,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: (isActive
        ? theme.typography.h6.fontWeight
        : theme.typography.body2.fontWeight) as number,
      lineHeight: 1.5,
    }),
    aiChip: {
      backgroundColor: COMPONENT_COLORS.ICON_PRIMARY,
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      height: theme.spacing(2.5),
      fontWeight: theme.typography.button.fontWeight as number,
      ...commonStyles.borderRadius(2.5),
      '& .MuiChip-label': {
        padding: `0 ${theme.spacing(1)}`,
        fontSize: theme.typography.caption.fontSize as string,
      },
    },
  };
};

export const useMediaPlayerStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    playerSection: {
      ...commonStyles.flexColumnGap(0),
      flexShrink: 0,
    },
    playerContainer: {
      ...commonStyles.flexColumnGap(1.5),
    },
    topRow: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    leftSection: {
      ...commonStyles.flexColumnGap(1.5),
      flexShrink: 0,
      ...commonStyles.flexAlignStart,
    },
    playButton: {
      width: theme.spacing(6),
      height: theme.spacing(6),
      borderRadius: '50%',
      backgroundColor: COMPONENT_COLORS.ICON_PRIMARY,
      color: COMPONENT_COLORS.TEXT_WHITE,
      padding: 0,
      flexShrink: 0,
      '&:hover': {
        backgroundColor: COMPONENT_COLORS.ICON_PRIMARY,
        opacity: 0.9,
      },
      '& svg': {
        color: COMPONENT_COLORS.TEXT_WHITE,
      },
    },
    playerTitle: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.h6.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight as number,
      lineHeight: 1.5,
      textAlign: 'left' as const,
      whiteSpace: 'nowrap' as const,
    },
    playerContent: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      minWidth: 0,
    },
    progressBarWrapper: {
      flex: 1,
      minWidth: 0,
      position: 'relative' as const,
    },
    progressBar: {
      width: '100%',
      height: theme.spacing(0.5),
      backgroundColor: COMPONENT_COLORS.BG_GREY2,
      ...commonStyles.borderRadius(0.5),
      cursor: 'pointer',
      position: 'relative' as const,
      transition: 'background-color 0.2s ease, height 0.2s ease',
      '&:hover': {
        height: theme.spacing(0.75),
        backgroundColor: COMPONENT_COLORS.ICON_PRIMARY,
      },
    },
    getProgressFill: (percentage: number) => ({
      width: `${percentage}%`,
      height: '100%',
      backgroundColor: COMPONENT_COLORS.ICON_PRIMARY,
      ...commonStyles.borderRadius(0.5),
      position: 'absolute' as const,
      left: 0,
      top: 0,
      transition: 'width 0.1s ease',
    }),
    getProgressHandle: (percentage: number) => ({
      position: 'absolute' as const,
      left: `calc(${percentage}% - 6px)`,
      top: '50%',
      transform: 'translateY(-50%)',
      width: theme.spacing(1.5),
      height: theme.spacing(1.5),
      borderRadius: '50%',
      backgroundColor: COMPONENT_COLORS.ICON_PRIMARY,
      cursor: 'grab',
      border: `2px solid ${COMPONENT_COLORS.TEXT_WHITE}`,
      '&:active': {
        cursor: 'grabbing',
      },
    }),
    timeIndicator: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
      ...commonStyles.ml(1),
    },
    timeText: {
      color: COMPONENT_COLORS.TEXT_WHITE,
      fontSize: theme.typography.caption.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.caption.fontWeight as number,
      whiteSpace: 'nowrap' as const,
    },
  };
};

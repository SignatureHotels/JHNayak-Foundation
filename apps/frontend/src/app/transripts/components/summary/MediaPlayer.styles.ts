import { useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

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
      zIndex: 1,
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


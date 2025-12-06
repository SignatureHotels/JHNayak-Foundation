import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useSentimentScoreStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      maxWidth: theme.spacing(110), // 880px / 8 = 110
      ...commonStyles.flexColumnGap(0),
    },
    cardLayout: {
      width: '100%',
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      overflow: 'hidden' as const,
      padding: 0,
    },
    chartContainer: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      flex: 1,
      minHeight: 0,
      padding: theme.spacing(2, 3),
      ...commonStyles.backgroundColor(themeColors.black),
    },
  };
};

export const useSentimentChartStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
      boxSizing: 'border-box' as const,
      ...commonStyles.mb(3),
    },
    chartContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.flexAlignCenter,
      justifyContent: 'stretch',
      padding: theme.spacing(1, 0),
      position: 'relative' as const,
      '& > div': {
        width: '100%',
        height: '100%',
      },
    },
    legend: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.paddingTop(1),
      flexShrink: 0,
    },
    legendTopRight: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-end',
      ...commonStyles.paddingBottom(1),
      flexShrink: 0,
      width: '100%',
    },
    legendItem: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    getLegendLine: (color: string, isDashed: boolean) => ({
      width: theme.spacing(3),
      height: '2px',
      backgroundColor: 'transparent',
      borderTop: isDashed ? `2px dashed ${color}` : `2px solid ${color}`,
      borderBottom: 'none',
    }),
    legendText: {
      fontSize: (theme.typography.body2.fontSize || '12px') as string,
      color: themeColors.white,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
    },
    annotationsContainer: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      pointerEvents: 'none' as const,
      padding: theme.spacing(2, 3),
      '& > *': {
        pointerEvents: 'auto' as const,
      },
    },
    getEventMarker: (color: string) => ({
      position: 'absolute' as const,
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      backgroundColor: color,
      border: `2px solid ${color}`,
      transform: 'translate(-50%, -50%)',
      cursor: 'pointer',
      zIndex: 5,
    }),
    getEventLine: (color: string, isHigh: boolean) => ({
      position: 'absolute' as const,
      width: '2px',
      backgroundColor: color,
      transform: 'translateX(-50%)',
      opacity: 0,
      transition: 'opacity 0.2s ease-in-out',
      height: '60px',
      top: isHigh ? '-30px' : '4px',
    }),
    eventLineVisible: {
      opacity: 1,
    },
    getEventAnnotation: (color: string, isHigh: boolean) => ({
      position: 'absolute' as const,
      backgroundColor: color,
      color: themeColors.white,
      padding: theme.spacing(0.5, 1),
      ...commonStyles.borderRadius(0.5),
      fontSize: (theme.typography.body2.fontSize || '11px') as string,
      fontWeight: (theme.typography.button.fontWeight || 500) as number,
      transform: isHigh ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
      marginBottom: isHigh ? theme.spacing(0.5) : 0,
      marginTop: isHigh ? 0 : theme.spacing(0.5),
      whiteSpace: 'nowrap' as const,
      pointerEvents: 'auto' as const,
      opacity: 0,
      visibility: 'hidden' as const,
      transition: 'opacity 0.2s ease-in-out, visibility 0.2s ease-in-out',
      top: isHigh ? '-90px' : '70px',
    }),
    eventAnnotationVisible: {
      opacity: 1,
      visibility: 'visible' as const,
    },
    getEventContainer: (left: string) => ({
      position: 'absolute' as const,
      top: '50%',
      left: left,
      transform: 'translate(-50%, -50%)',
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      zIndex: 10,
      cursor: 'pointer',
      '&:hover': {
        '& > div:nth-of-type(2)': {
          opacity: 1,
        },
        '& > div:nth-of-type(3)': {
          opacity: 1,
          visibility: 'visible',
        },
      },
    }),
    eventLabel: {
      fontSize: (theme.typography.body2.fontSize || '10px') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      ...commonStyles.mb(0.25),
    },
    eventDescription: {
      fontSize: (theme.typography.body2.fontSize || '9px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      opacity: 0.9,
    },
  };
};

export const useChartModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    dialog: {
      '& .MuiDialog-container': {
        alignItems: 'flex-start',
        paddingTop: theme.spacing(3),
      },
      '& .MuiBackdrop-root': {
        backgroundColor: alpha(themeColors.black, 0.7),
      },
      // Transparent scrollbar
      '& ::-webkit-scrollbar': {
        width: '8px',
        height: '8px',
      },
      '& ::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '& ::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.2),
        borderRadius: '4px',
        '&:hover': {
          background: alpha(themeColors.white, 0.3),
        },
      },
      // Firefox scrollbar
      scrollbarWidth: 'thin',
      scrollbarColor: `${alpha(themeColors.white, 0.2)} transparent`,
    },
    dialogPaper: {
      maxWidth: '95vw',
      width: '100%',
      maxHeight: '95vh',
      margin: 0,
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      overflow: 'hidden',
      // Transparent scrollbar for paper
      '& ::-webkit-scrollbar': {
        width: '8px',
        height: '8px',
      },
      '& ::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '& ::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.2),
        borderRadius: '4px',
        '&:hover': {
          background: alpha(themeColors.white, 0.3),
        },
      },
      scrollbarWidth: 'thin',
      scrollbarColor: `${alpha(themeColors.white, 0.2)} transparent`,
    },
    content: {
      padding: 0,
      ...commonStyles.backgroundColor(themeColors.black),
      '&.MuiDialogContent-root': {
        padding: 0,
        // Transparent scrollbar
        '& ::-webkit-scrollbar': {
          width: '8px',
          height: '8px',
        },
        '& ::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '& ::-webkit-scrollbar-thumb': {
          background: alpha(themeColors.white, 0.2),
          borderRadius: '4px',
          '&:hover': {
            background: alpha(themeColors.white, 0.3),
          },
        },
        scrollbarWidth: 'thin',
        scrollbarColor: `${alpha(themeColors.white, 0.2)} transparent`,
      },
    },
    cardLayout: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      overflow: 'hidden' as const,
      padding: 0,
      display: 'flex',
      flexDirection: 'column',
      minHeight: '80vh',
      // Transparent scrollbar
      '& ::-webkit-scrollbar': {
        width: '8px',
        height: '8px',
      },
      '& ::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '& ::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.2),
        borderRadius: '4px',
        '&:hover': {
          background: alpha(themeColors.white, 0.3),
        },
      },
      scrollbarWidth: 'thin',
      scrollbarColor: `${alpha(themeColors.white, 0.2)} transparent`,
    },
    header: {
      ...commonStyles.flexRowGap(0),
      justifyContent: 'flex-end',
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(2, 3),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
      flexShrink: 0,
    },
    closeButton: {
      color: themeColors.white,
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
      },
      '& svg': {
        color: themeColors.white,
      },
    },
    chartContainer: {
      flex: 1,
      minHeight: 0,
      padding: theme.spacing(2, 3),
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      ...commonStyles.backgroundColor(themeColors.black),
      // Transparent scrollbar
      '& ::-webkit-scrollbar': {
        width: '8px',
        height: '8px',
      },
      '& ::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '& ::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.2),
        borderRadius: '4px',
        '&:hover': {
          background: alpha(themeColors.white, 0.3),
        },
      },
      scrollbarWidth: 'thin',
      scrollbarColor: `${alpha(themeColors.white, 0.2)} transparent`,
    },
  };
};

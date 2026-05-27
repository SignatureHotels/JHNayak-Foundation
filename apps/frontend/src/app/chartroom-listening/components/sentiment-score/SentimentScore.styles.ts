import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useSentimentScoreStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      // maxWidth: theme.spacing(110), // Removed to allow full width
      ...commonStyles.flexColumnGap(0),
      [theme.breakpoints.down('lg')]: {
        maxWidth: '100%',
      },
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
      [theme.breakpoints.down('md')]: {
        padding: theme.spacing(1.5, 2),
      },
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
      height: theme.spacing(0.25), // 2px
      backgroundColor: 'transparent',
      borderTop: isDashed
        ? `${theme.spacing(0.25)} dashed ${color}`
        : `${theme.spacing(0.25)} solid ${color}`,
      borderBottom: 'none',
    }),
    legendText: {
      // fontSize and fontWeight handled by Typography variant="body2"
      color: themeColors.white,
    },
    loadingText: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="body2"
    },
    baseBarsContainer: {
      width: '100%',
      height: '18px',
      position: 'relative' as const,
      marginTop: theme.spacing(0.5),
      boxSizing: 'border-box' as const,
    },
    baseBar: {
      justifySelf: 'center' as const,
      width: '20px',
      height: '12px',
      backgroundColor: themeColors.warning,
      opacity: 0.4,
      borderRadius: '2px',
      boxShadow: `0 0 0 1px ${alpha(themeColors.warning, 0.2)}`,
      cursor: 'pointer',
      transition: 'opacity 0.2s ease-out, transform 0.2s ease-out',
      '&:hover': {
        opacity: 0.7,
        transform: 'scale(1.1)',
      },
      '&:active': {
        transform: 'scale(0.95)',
      },
    },
    tooltipButton: {
      minWidth: 'auto',
      padding: theme.spacing(0.5, 1),
      fontSize: '12px',
      color: themeColors.white,
      '&:hover': {
        ...commonStyles.backgroundColor(themeColors.grey1),
        color: themeColors.white,
      },
      '& .MuiButton-text': {
        color: themeColors.white,
      },
    },
    tooltipBorderRadius: theme.spacing(1.5), // 12px
    tooltipPadding: `${theme.spacing(1)} ${theme.spacing(1.5)}`, // 8px 12px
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
      width: theme.spacing(1), // 8px
      height: theme.spacing(1), // 8px
      borderRadius: '50%',
      backgroundColor: color,
      border: `${theme.spacing(0.25)} solid ${color}`, // 2px
      transform: 'translate(-50%, -50%)',
      cursor: 'pointer',
      zIndex: 5,
    }),
    getEventLine: (color: string, isHigh: boolean) => ({
      position: 'absolute' as const,
      width: theme.spacing(0.25), // 2px
      backgroundColor: color,
      transform: 'translateX(-50%)',
      opacity: 0,
      transition: 'opacity 0.2s ease-in-out',
      height: theme.spacing(7.5), // 60px
      top: isHigh ? theme.spacing(-3.75) : theme.spacing(0.5), // -30px : 4px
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
      // fontSize and fontWeight handled by Typography variant="body2"
      transform: isHigh ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
      marginBottom: isHigh ? theme.spacing(0.5) : 0,
      marginTop: isHigh ? 0 : theme.spacing(0.5),
      whiteSpace: 'nowrap' as const,
      pointerEvents: 'auto' as const,
      opacity: 0,
      visibility: 'hidden' as const,
      transition: 'opacity 0.2s ease-in-out, visibility 0.2s ease-in-out',
      top: isHigh ? theme.spacing(-11.25) : theme.spacing(8.75), // -90px : 70px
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
      // fontSize handled by Typography variant, fontWeight handled by Typography
      ...commonStyles.mb(0.25),
    },
    eventDescription: {
      // fontSize and fontWeight handled by Typography variant="body2"
      opacity: 0.9,
    },
    getChartContainerAnimated: (isAnimating: boolean) => ({
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.flexAlignCenter,
      justifyContent: 'stretch',
      padding: theme.spacing(1, 0),
      position: 'relative' as const,
      opacity: isAnimating ? 0.7 : 1,
      transition: 'opacity 0.3s ease-out',
      '& > div': {
        width: '100%',
        height: '100%',
      },
    }),
    chartStyles: `
      /* Keyframes for bar animations */
      @keyframes barAppear {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 0.4;
          transform: translateY(0);
        }
      }
    `,
    barModalContent: {
      padding: theme.spacing(2),
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(2),
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: '300px',
    },
    barModalButton: {
      minWidth: '100px',
      padding: theme.spacing(1, 2),
      fontSize: '14px',
      fontWeight: 600,
      color: themeColors.white,
      border: `1px solid ${alpha(themeColors.white, 0.2)} `,
      borderRadius: theme.spacing(1),
      transition: 'all 0.2s ease-in-out',
      '&:hover': {
        backgroundColor: alpha(themeColors.white, 0.1),
        borderColor: themeColors.white,
        transform: 'translateY(-1px)',
        boxShadow: `0 4px 12px ${alpha(themeColors.black, 0.5)} `,
      },
      '&:active': {
        transform: 'translateY(0)',
      },
    },
  };
};

export const useCommentsBarOverlayStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    overlay: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'hidden' as const,
      pointerEvents: 'none' as const,
      zIndex: 1,
    },
    bar: {
      position: 'absolute' as const,
      backgroundColor: '#FFD700', // Yellow color (gold)
      opacity: 0.4,
      borderRadius: '2px 2px 0 0', // Rounded top corners only
      pointerEvents: 'auto' as const,
      cursor: 'pointer',
      transition: 'opacity 0.2s ease-out',
      '&:hover': {
        opacity: 0.7,
        border: `1px solid ${themeColors.white} `,
      },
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
        width: theme.spacing(1), // 8px
        height: theme.spacing(1), // 8px
      },
      '& ::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '& ::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.2),
        borderRadius: theme.spacing(0.5), // 4px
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
      border: `1px solid ${alpha(themeColors.white, 0.1)} `,
      overflow: 'hidden',
      // Transparent scrollbar for paper
      '& ::-webkit-scrollbar': {
        width: theme.spacing(1), // 8px
        height: theme.spacing(1), // 8px
      },
      '& ::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '& ::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.2),
        borderRadius: theme.spacing(0.5), // 4px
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
          width: theme.spacing(1), // 8px
          height: theme.spacing(1), // 8px
        },
        '& ::-webkit-scrollbar-track': {
          background: 'transparent',
        },
        '& ::-webkit-scrollbar-thumb': {
          background: alpha(themeColors.white, 0.2),
          borderRadius: theme.spacing(0.5), // 4px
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
      border: `1px solid ${alpha(themeColors.white, 0.1)} `,
      overflow: 'hidden' as const,
      padding: 0,
      display: 'flex',
      flexDirection: 'column',
      minHeight: '80vh',
      // Transparent scrollbar
      '& ::-webkit-scrollbar': {
        width: theme.spacing(1), // 8px
        height: theme.spacing(1), // 8px
      },
      '& ::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '& ::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.2),
        borderRadius: theme.spacing(0.5), // 4px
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
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)} `,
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
        width: theme.spacing(1), // 8px
        height: theme.spacing(1), // 8px
      },
      '& ::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '& ::-webkit-scrollbar-thumb': {
        background: alpha(themeColors.white, 0.2),
        borderRadius: theme.spacing(0.5), // 4px
        '&:hover': {
          background: alpha(themeColors.white, 0.3),
        },
      },
      scrollbarWidth: 'thin',
      scrollbarColor: `${alpha(themeColors.white, 0.2)} transparent`,
    },
  };
};

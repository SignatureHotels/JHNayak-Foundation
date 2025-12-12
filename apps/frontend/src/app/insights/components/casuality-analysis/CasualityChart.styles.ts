import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useCasualityChartStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    chartContainer: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
      boxSizing: 'border-box' as const,
    },
    chartWrapper: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.flexRowGap(0),
      alignItems: 'stretch',
      justifyContent: 'stretch',
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(0),
      position: 'relative' as const,
      '& > div': {
        width: '100%',
        height: '100%',
      },
    },
    overlay: {
      position: 'absolute' as const,
      inset: 0,
      pointerEvents: 'none' as const,
    },
    eventCard: {
      position: 'absolute' as const,
      top: '8%',
      minWidth: 170,
      maxWidth: 190,
      backgroundColor: '#0b101a',
      border: '1px solid rgba(255,255,255,0.15)',
      borderRadius: 10,
      padding: '8px 10px',
      boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
      pointerEvents: 'auto' as const,
      color: '#fff',
      zIndex: 2,
      transform: 'translateX(-50%)',
    },
    eventTitle: {
      fontWeight: 600,
      fontSize: 13,
      marginBottom: 2,
    },
    eventPrice: {
      fontSize: 11,
      marginTop: 1,
      opacity: 0.85,
    },
    eventBody: {
      fontSize: 11,
      opacity: 0.9,
      lineHeight: 1.4,
      maxHeight: 48,
      overflow: 'hidden',
    },
  };
};


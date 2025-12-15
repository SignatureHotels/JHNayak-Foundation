import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useCasualityChartStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    chartContainer: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
      boxSizing: 'border-box' as const,
      overflow: 'hidden', // Prevent cards from spilling out
      position: 'relative' as const,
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
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'flex-end', // Align cards to the right (latest events)
      alignItems: 'flex-start', // Align to top
      gap: 10,
      padding: '10px 20px 10px 10px',
      overflowX: 'auto', // Allow scrolling if too many cards
    },
    eventCard: {
      position: 'relative' as const,
      // Removed absolute positioning props to let Flexbox handle layout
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

export const tooltipCss = {
  container: `max-width: 300px; white-space: normal; background-color: #000; border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; padding: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.3);`,
  title: `font-weight: bold; margin-bottom: 8px; color: #fff; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 4px; font-size: 12px;`,
  item: `margin-bottom: 6px; color: #ddd; font-size: 11px; line-height: 1.4; word-wrap: break-word;`,
};


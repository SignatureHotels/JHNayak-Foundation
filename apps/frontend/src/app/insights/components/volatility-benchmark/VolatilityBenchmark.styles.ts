import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS } from '../../utils/constants';

export const useVolatilityBenchmarkStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      flex: 1,
      minHeight: 0,
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      boxSizing: 'border-box' as const,
      width: '100%',
      [theme.breakpoints.down('md')]: {
        ...commonStyles.padding(1.5),
      },
    },
    description: {
      color: alpha(themeColors.white, 0.7),
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      ...commonStyles.mb(2),
      ...commonStyles.mt(2),
      lineHeight: 1.5,
    },
    barsContainer: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.mb(2),
      ...commonStyles.mt(3),
    },
  };
};

export const useBenchmarkBarStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    barRow: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
    },
    barLabel: {
      color: themeColors.white,
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      minWidth: theme.spacing(10),
    },
    barContainer: {
      flex: 1,
      display: 'flex',
      height: theme.spacing(6.25),
      ...commonStyles.borderRadius(0.5),
      overflow: 'hidden',
      backgroundColor: themeColors.grey1, // Default background for the "remaining" part
      position: 'relative' as const,
    },
    barWrapper: {
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1.5),
      '&:hover .volatility-value': {
        opacity: 1,
      },
    },
    volatilitySegment: {
      ...commonStyles.backgroundColor(themeColors.green),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    getVolatilitySegment: (widthPercent: number) => ({
      ...commonStyles.backgroundColor(themeColors.green),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      width: `${widthPercent}%`,
      height: '100%',
    }),
    remainingSegment: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      position: 'relative' as const,
    },
    getRemainingSegment: (widthPercent: number) => ({
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      position: 'relative' as const,
      width: `${widthPercent}%`,
    }),
    volatilityText: {
      color: themeColors.black, // Opaque black when visible
      fontWeight: 600,
      fontSize: '14px',
      whiteSpace: 'nowrap' as const,
      opacity: 0, // Hidden by default
      transition: 'opacity 0.2s ease-in-out',
    },
    multiplierText: {
      color: themeColors.white,
      fontWeight: 600,
      fontSize: '14px',
      width: '40px', // Fixed width to ensure barContainers align
    },
  };
};

export const useUpdateFooterStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    footer: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'flex-end',
    },
    updateIndicator: {
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
      ...commonStyles.backgroundColor(alpha(themeColors.lightBlue, 0.5)),
      ...commonStyles.mt(3),
    },
    updateText: {
      color: alpha(themeColors.lightBlue, 0.5),
      // fontSize, fontWeight, and fontFamily handled by Typography variant="body2"
      ...commonStyles.mt(3),
    },
  };
};

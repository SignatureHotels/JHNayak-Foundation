import { alpha, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import {
  getTechnicalIndicatorPalette,
  TechnicalIndicatorColorMode,
} from '../../utils/colorMode';

export const useIndicatorCardsStyles = (
  colorMode: TechnicalIndicatorColorMode
) => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const pageFontFamily = theme.typography.fontFamily;
  const colors = getTechnicalIndicatorPalette(colorMode);

  return {
    container: {
      width: '100%',
      overflowX: 'auto' as const,
      overflowY: 'hidden' as const,
      paddingBottom: theme.spacing(0.5),
      '&::-webkit-scrollbar': {
        height: '6px',
      },
      '&::-webkit-scrollbar-track': {
        backgroundColor: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        borderRadius: theme.spacing(0.5),
        backgroundColor: colors.border,
      },
    },
    cardsRow: {
      display: 'grid',
      gridTemplateColumns:
        'repeat(6, minmax(132px, 1fr)) minmax(132px, 0.9fr)',
      gap: theme.spacing(1.5),
      minWidth: theme.spacing(124),
      width: '100%',
      [theme.breakpoints.up('xl')]: {
        gap: theme.spacing(2),
      },
    },
    card: {
      ...commonStyles.flexColumnGap(0),
      minHeight: theme.spacing(22),
      padding: theme.spacing(1.75),
      ...commonStyles.backgroundColor(colors.surface),
      border: `1px solid ${colors.border}`,
      ...commonStyles.borderRadius(1),
      boxSizing: 'border-box' as const,
      transition: 'background-color 180ms ease, border-color 180ms ease',
    },
    recommendationCard: {
      ...commonStyles.flexColumnGap(0),
      minHeight: theme.spacing(22),
      padding: theme.spacing(1.75),
      ...commonStyles.backgroundColor(colors.surface),
      border: `1px solid ${alpha(colors.accent, 0.55)}`,
      boxShadow: `0 0 0 1px ${alpha(colors.accent, 0.12)}`,
      ...commonStyles.borderRadius(1),
      boxSizing: 'border-box' as const,
      transition: 'background-color 180ms ease, border-color 180ms ease',
    },
    title: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '0.75rem',
      fontWeight: 600,
      lineHeight: 1.25,
      textTransform: 'uppercase' as const,
      minHeight: theme.spacing(3.75),
      letterSpacing: 0,
    },
    scoreRow: {
      display: 'flex',
      alignItems: 'baseline',
      marginTop: theme.spacing(0.75),
      marginBottom: theme.spacing(1.25),
    },
    score: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '1.4rem',
      fontWeight: 700,
      lineHeight: 1,
    },
    scoreSuffix: {
      color: colors.textMuted,
      fontFamily: pageFontFamily,
      fontSize: '0.8rem',
      fontWeight: 600,
      lineHeight: 1,
      marginLeft: theme.spacing(0.25),
    },
    gaugeWrapper: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      flex: 1,
      minHeight: theme.spacing(11),
    },
    gauge: (score: number, color: string) => ({
      width: theme.spacing(9.5),
      height: theme.spacing(9.5),
      borderRadius: '50%',
      display: 'grid',
      placeItems: 'center',
      background: `conic-gradient(${color} ${Math.max(
        0,
        Math.min(score, 100)
      )}%, ${alpha(color, 0.25)} 0)`,
      position: 'relative' as const,
      '&::before': {
        content: '""',
        position: 'absolute' as const,
        inset: theme.spacing(1.05),
        borderRadius: '50%',
        backgroundColor: colors.surface,
      },
    }),
    gaugeText: (color: string) => ({
      position: 'relative' as const,
      zIndex: 1,
      color,
      fontFamily: pageFontFamily,
      fontSize: '0.7rem',
      fontWeight: 600,
      lineHeight: 1.2,
      textAlign: 'center' as const,
      maxWidth: theme.spacing(7),
    }),
    recommendationTitle: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '0.72rem',
      fontWeight: 600,
      lineHeight: 1.2,
      textTransform: 'uppercase' as const,
      letterSpacing: 0,
      minHeight: theme.spacing(3.75),
    },
    buyButton: {
      height: theme.spacing(4),
      marginTop: theme.spacing(2.75),
      borderRadius: theme.spacing(0.5),
      ...commonStyles.backgroundColor(colors.green),
      color: '#061015',
      fontFamily: pageFontFamily,
      fontSize: '1.1rem',
      fontWeight: 700,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    },
    confidenceWrapper: {
      marginTop: 'auto',
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      paddingTop: theme.spacing(1),
    },
    confidenceValue: {
      color: '#00DDF2',
      fontFamily: pageFontFamily,
      fontSize: '1.6rem',
      fontWeight: 700,
      lineHeight: 1,
    },
    confidenceLabel: {
      color: colors.textMuted,
      fontFamily: pageFontFamily,
      fontSize: '0.75rem',
      fontWeight: 600,
      letterSpacing: 0,
      marginTop: theme.spacing(0.8),
      textTransform: 'uppercase' as const,
    },
  };
};

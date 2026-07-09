import { alpha, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import {
  getTechnicalIndicatorPalette,
  TechnicalIndicatorColorMode,
} from '../../utils/colorMode';

type ScoreTone = 'green' | 'blue' | 'red';

const TONE_COLOR: Record<ScoreTone, string> = {
  green: '#00F08A',
  blue: '#4EA3FF',
  red: '#FF5E66',
};

export const useAlphaIntelligenceBreakdownStyles = (
  colorMode: TechnicalIndicatorColorMode
) => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const pageFontFamily = theme.typography.fontFamily;
  const colors = getTechnicalIndicatorPalette(colorMode);

  return {
    container: {
      ...commonStyles.flexColumnGap(1.5),
      width: '100%',
      minWidth: 0,
      height: '100%',
    },
    title: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '1.15rem',
      fontWeight: 700,
      lineHeight: 1.25,
      letterSpacing: 0,
    },
    card: {
      ...commonStyles.flexColumnGap(2),
      width: '100%',
      height: '100%',
      minHeight: theme.spacing(42),
      padding: theme.spacing(2),
      ...commonStyles.backgroundColor(colors.surface),
      border: `1px solid ${colors.border}`,
      ...commonStyles.borderRadius(1),
      boxSizing: 'border-box' as const,
      transition: 'background-color 180ms ease, border-color 180ms ease',
    },
    gaugeWrapper: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      paddingTop: theme.spacing(0.5),
    },
    gauge: (score: number) => ({
      width: theme.spacing(11),
      height: theme.spacing(11),
      borderRadius: '50%',
      display: 'grid',
      placeItems: 'center',
      background: `conic-gradient(#4EA3FF ${score}%, ${alpha(
        '#4EA3FF',
        colorMode === 'light' ? 0.16 : 0.28
      )} 0)`,
      position: 'relative' as const,
      '&::before': {
        content: '""',
        position: 'absolute' as const,
        inset: theme.spacing(1.25),
        borderRadius: '50%',
        backgroundColor: colors.surface,
      },
    }),
    gaugeContent: {
      position: 'relative' as const,
      zIndex: 1,
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      gap: theme.spacing(0.35),
    },
    gaugeScore: {
      color: '#4EA3FF',
      fontFamily: pageFontFamily,
      fontSize: '1.45rem',
      fontWeight: 800,
      lineHeight: 1,
    },
    gaugeLabel: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '0.56rem',
      fontWeight: 600,
      lineHeight: 1,
      textTransform: 'uppercase' as const,
    },
    scoreGrid: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: theme.spacing(1.45),
    },
    scoreItem: {
      ...commonStyles.flexColumnGap(0.7),
      minWidth: 0,
    },
    scoreHeader: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr) auto auto',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    scoreLabel: {
      color: colors.textMuted,
      fontFamily: pageFontFamily,
      fontSize: '0.78rem',
      fontWeight: 700,
      lineHeight: 1.25,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap' as const,
    },
    strength: {
      color: colors.textMuted,
      fontFamily: pageFontFamily,
      fontSize: '0.66rem',
      fontWeight: 700,
      lineHeight: 1,
      textTransform: 'uppercase' as const,
    },
    scoreValue: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '1rem',
      fontWeight: 800,
      lineHeight: 1,
    },
    track: {
      width: '100%',
      height: theme.spacing(0.75),
      borderRadius: theme.spacing(1),
      backgroundColor: colorMode === 'light' ? '#D7E0EA' : '#123E36',
      overflow: 'hidden' as const,
    },
    fill: (score: number, tone: ScoreTone) => ({
      width: `${Math.max(0, Math.min(score, 100))}%`,
      height: '100%',
      borderRadius: theme.spacing(1),
      backgroundColor: TONE_COLOR[tone],
    }),
    stateContent: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
      minHeight: theme.spacing(24),
    },
    stateText: {
      color: colors.textMuted,
      fontFamily: pageFontFamily,
      fontSize: '0.82rem',
      fontWeight: 500,
      lineHeight: 1.3,
      textAlign: 'center' as const,
    },
    loadingSpinner: {
      color: colors.accent,
    },
  };
};

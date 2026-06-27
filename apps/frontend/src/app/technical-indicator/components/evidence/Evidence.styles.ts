import { alpha, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import {
  getTechnicalIndicatorPalette,
  TechnicalIndicatorColorMode,
} from '../../utils/colorMode';

export const useEvidenceStyles = (colorMode: TechnicalIndicatorColorMode) => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const pageFontFamily = theme.typography.fontFamily;
  const colors = getTechnicalIndicatorPalette(colorMode);

  return {
    container: {
      ...commonStyles.flexColumnGap(1.5),
      width: '100%',
    },
    title: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '1.15rem',
      fontWeight: 700,
      lineHeight: 1.25,
      letterSpacing: 0,
    },
    cardsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
      gap: theme.spacing(1.5),
      width: '100%',
      [theme.breakpoints.up('sm')]: {
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      },
      [theme.breakpoints.up('lg')]: {
        gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
      },
      [theme.breakpoints.up('xl')]: {
        gap: theme.spacing(2),
      },
    },
    card: {
      ...commonStyles.flexColumnGap(1.25),
      minHeight: theme.spacing(24),
      padding: theme.spacing(1.85),
      ...commonStyles.backgroundColor(colors.surface),
      border: `1px solid ${colors.border}`,
      ...commonStyles.borderRadius(1),
      boxSizing: 'border-box' as const,
      transition:
        'background-color 180ms ease, border-color 180ms ease, color 180ms ease',
    },
    cardHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
      minHeight: theme.spacing(3),
    },
    iconWrap: {
      width: theme.spacing(2.1),
      height: theme.spacing(2.1),
      flexShrink: 0,
      display: 'grid',
      placeItems: 'center',
      color: colors.text,
      opacity: colorMode === 'light' ? 0.78 : 0.86,
    },
    cardTitle: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '0.9rem',
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap' as const,
    },
    rows: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
    },
    row: (isLast: boolean) => ({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing(1.25),
      paddingTop: theme.spacing(0.8),
      paddingBottom: theme.spacing(0.8),
      borderBottom: isLast ? 'none' : `1px solid ${alpha(colors.text, 0.1)}`,
      minWidth: 0,
    }),
    rowLabel: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '0.82rem',
      fontWeight: 500,
      lineHeight: 1.25,
      minWidth: 0,
      flex: '0 1 50%',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap' as const,
      opacity: colorMode === 'light' ? 0.82 : 0.88,
    },
    rowValue: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '0.82rem',
      fontWeight: 600,
      lineHeight: 1.25,
      textAlign: 'right' as const,
      whiteSpace: 'nowrap' as const,
      minWidth: 0,
      flex: '1 1 45%',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
    rowLink: {
      color: colors.accent,
      fontFamily: pageFontFamily,
      fontSize: '0.82rem',
      fontWeight: 600,
      lineHeight: 1.25,
      textAlign: 'right' as const,
      whiteSpace: 'nowrap' as const,
      minWidth: 0,
      flex: '1 1 45%',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      textDecoration: 'none',
      '&:hover': {
        textDecoration: 'underline',
      },
    },
    rowTooltip: {
      backgroundColor: '#000000',
      color: '#FFFFFF',
      border: '1px solid rgba(255, 255, 255, 0.14)',
      fontFamily: pageFontFamily,
      fontSize: '0.75rem',
      fontWeight: 500,
      lineHeight: 1.45,
      padding: theme.spacing(1.1, 1.35),
      maxWidth: theme.spacing(36),
      whiteSpace: 'normal' as const,
      wordBreak: 'break-word' as const,
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
    },
    rowTooltipArrow: {
      color: '#000000',
      '&::before': {
        border: '1px solid rgba(255, 255, 255, 0.14)',
      },
    },
    emptyState: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
      minHeight: theme.spacing(14),
      color: alpha(colors.text, colorMode === 'light' ? 0.55 : 0.62),
      fontFamily: pageFontFamily,
      fontSize: '0.82rem',
      fontWeight: 500,
      lineHeight: 1.35,
      textAlign: 'center' as const,
    },
  };
};

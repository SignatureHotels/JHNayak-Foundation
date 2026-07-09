import { alpha, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import {
  getTechnicalIndicatorPalette,
  TechnicalIndicatorColorMode,
} from '../../utils/colorMode';

export const useCompositeSignalIntelligenceStyles = (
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
    },
    title: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '1.15rem',
      fontWeight: 700,
      lineHeight: 1.25,
      letterSpacing: 0,
    },
    cardsRow: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(1.5),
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
      [theme.breakpoints.up('xl')]: {
        gap: theme.spacing(2),
      },
    },
    card: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: theme.spacing(1.4),
      flexShrink: 0,
      width: theme.spacing(34),
      minWidth: theme.spacing(34),
      minHeight: theme.spacing(40),
      maxHeight: theme.spacing(52),
      padding: theme.spacing(1.85),
      ...commonStyles.backgroundColor(colors.surface),
      border: `1px solid ${colors.border}`,
      ...commonStyles.borderRadius(1),
      boxSizing: 'border-box' as const,
      transition:
        'background-color 180ms ease, border-color 180ms ease, color 180ms ease',
    },
    cardTop: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: theme.spacing(1.5),
      flexShrink: 0,
    },
    signalGroup: {
      ...commonStyles.flexColumnGap(0.8),
      minWidth: 0,
    },
    cardTitle: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '1rem',
      fontWeight: 700,
      lineHeight: 1.3,
      letterSpacing: 0,
      wordBreak: 'break-word' as const,
    },
    statusPill: (status: string) => {
      const norm = status.toLowerCase();
      let statusColor = colors.green;
      if (norm.includes('bearish')) {
        statusColor = colors.bearish;
      } else if (norm.includes('neutral')) {
        statusColor = colors.warning;
      }

      return {
        width: 'fit-content',
        minWidth: theme.spacing(7.2),
        padding: theme.spacing(0.35, 1.15),
        borderRadius: theme.spacing(0.7),
        border: `1px solid ${statusColor}`,
        color: statusColor,
        fontFamily: pageFontFamily,
        fontSize: '0.75rem',
        fontWeight: 700,
        lineHeight: 1.15,
        textAlign: 'center' as const,
        backgroundColor: alpha(statusColor, colorMode === 'light' ? 0.08 : 0.12),
      };
    },
    rowStatusPill: (status: string) => {
      const norm = status.toLowerCase();
      let statusColor = colors.green;
      if (norm.includes('bearish')) {
        statusColor = colors.bearish;
      } else if (norm.includes('neutral')) {
        statusColor = colors.warning;
      }

      return {
        width: 'fit-content',
        minWidth: theme.spacing(7.2),
        padding: theme.spacing(0.35, 1.1),
        borderRadius: theme.spacing(0.65),
        border: `1px solid ${statusColor}`,
        color: statusColor,
        fontFamily: pageFontFamily,
        fontSize: '0.75rem',
        fontWeight: 700,
        lineHeight: 1.15,
        textAlign: 'center' as const,
        backgroundColor: alpha(statusColor, colorMode === 'light' ? 0.1 : 0.16),
        flexShrink: 0,
      };
    },
    confidenceGroup: {
      ...commonStyles.flexColumnGap(0.25),
      alignItems: 'flex-end',
      flexShrink: 0,
    },
    confidenceLabel: {
      color: colors.textMuted,
      fontFamily: pageFontFamily,
      fontSize: '0.78rem',
      fontWeight: 500,
      lineHeight: 1.2,
    },
    confidenceValue: {
      color: '#4EA3FF',
      fontFamily: pageFontFamily,
      fontSize: '1.55rem',
      fontWeight: 800,
      lineHeight: 1,
    },
    rows: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      flexShrink: 0,
    },
    row: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing(1),
      paddingTop: theme.spacing(0.65),
      paddingBottom: theme.spacing(0.65),
      borderBottom: `1px solid ${alpha(colors.text, 0.1)}`,
      minWidth: 0,
    },
    rowLabel: {
      color: colors.textMuted,
      fontFamily: pageFontFamily,
      fontSize: '0.78rem',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    rowValue: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '0.78rem',
      fontWeight: 700,
      lineHeight: 1.25,
      textAlign: 'right' as const,
    },
    evidenceBlock: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: theme.spacing(0.7),
      flex: '1 1 auto',
      minHeight: 0,
      overflow: 'hidden',
    },
    evidenceLabel: {
      color: colors.textMuted,
      fontFamily: pageFontFamily,
      fontSize: '0.78rem',
      fontWeight: 600,
      lineHeight: 1.25,
      flexShrink: 0,
    },
    evidenceList: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: theme.spacing(0.55),
      margin: 0,
      padding: 0,
      paddingRight: theme.spacing(0.25),
      listStyle: 'none',
      flex: '1 1 auto',
      minHeight: 0,
      maxHeight: theme.spacing(22),
      overflowY: 'auto' as const,
      overflowX: 'hidden' as const,
      '&::-webkit-scrollbar': {
        width: '4px',
      },
      '&::-webkit-scrollbar-track': {
        backgroundColor: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        borderRadius: theme.spacing(0.5),
        backgroundColor: colors.border,
      },
    },
    evidenceItem: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: theme.spacing(0.75),
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '0.75rem',
      fontWeight: 600,
      lineHeight: 1.35,
      wordBreak: 'break-word' as const,
    },
    checkIcon: {
      width: theme.spacing(1.45),
      height: theme.spacing(1.45),
      flexShrink: 0,
      display: 'grid',
      placeItems: 'center',
      borderRadius: '50%',
      border: `1px solid ${colors.green}`,
      color: colors.green,
      fontSize: '0.58rem',
      fontWeight: 800,
      lineHeight: 1,
    },
    interpretationBox: {
      marginTop: 'auto',
      flexShrink: 0,
      padding: theme.spacing(1.1),
      borderRadius: theme.spacing(0.5),
      border: `1px solid ${alpha(colors.accent, 0.5)}`,
      backgroundColor: alpha(colors.accent, colorMode === 'light' ? 0.08 : 0.1),
    },
    interpretationLabel: {
      color: colors.textMuted,
      fontFamily: pageFontFamily,
      fontSize: '0.72rem',
      fontWeight: 700,
      lineHeight: 1.2,
      marginBottom: theme.spacing(0.45),
    },
    interpretationText: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '0.75rem',
      fontWeight: 600,
      lineHeight: 1.25,
      display: '-webkit-box',
      WebkitLineClamp: 3,
      WebkitBoxOrient: 'vertical' as const,
      overflow: 'hidden',
    },
    interpretationBoxInteractive: {
      cursor: 'help',
      transition: 'border-color 200ms ease, background-color 200ms ease',
      '&:hover': {
        borderColor: alpha(colors.accent, 0.85),
        backgroundColor: alpha(colors.accent, colorMode === 'light' ? 0.12 : 0.16),
      },
    },
    interpretationTooltip: {
      backgroundColor: '#000000',
      color: '#FFFFFF',
      border: `1px solid rgba(255, 255, 255, 0.14)`,
      fontFamily: pageFontFamily,
      fontSize: '0.75rem',
      fontWeight: 500,
      lineHeight: 1.45,
      padding: theme.spacing(1.1, 1.35),
      maxWidth: theme.spacing(36),
      maxHeight: theme.spacing(32),
      overflowY: 'auto' as const,
      overflowX: 'hidden' as const,
      whiteSpace: 'normal' as const,
      wordBreak: 'break-word' as const,
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
      '&::-webkit-scrollbar': {
        width: '4px',
      },
      '&::-webkit-scrollbar-track': {
        backgroundColor: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        borderRadius: theme.spacing(0.5),
        backgroundColor: 'rgba(255, 255, 255, 0.28)',
      },
    },
    interpretationTooltipArrow: {
      color: '#000000',
      '&::before': {
        border: '1px solid rgba(255, 255, 255, 0.14)',
      },
    },
    stateCard: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 200,
      backgroundColor: colors.surface,
      border: `1px solid ${colors.border}`,
      borderRadius: 1,
    },
    loadingSpinner: {
      color: colors.accent,
    },
    errorText: {
      color: colors.bearish,
      fontSize: '0.88rem',
    },
    emptyText: {
      color: colors.textMuted,
      fontSize: '0.88rem',
    },
  };
};

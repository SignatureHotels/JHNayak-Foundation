import { alpha, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import {
  getTechnicalIndicatorPalette,
  TechnicalIndicatorColorMode,
} from '../../utils/colorMode';

export const useTechnicalIndicatorAnalysisStyles = (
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
      minHeight: 0,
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
      width: '100%',
      height: theme.spacing(54),
      paddingLeft: theme.spacing(1.8),
      paddingRight: theme.spacing(1.8),
      paddingBottom: theme.spacing(1.8),
      paddingTop: 0,
      ...commonStyles.backgroundColor(colors.surface),
      border: `1px solid ${colors.border}`,
      ...commonStyles.borderRadius(1),
      boxSizing: 'border-box' as const,
      overflowX: 'hidden' as const,
      overflowY: 'auto' as const,
      transition: 'background-color 180ms ease, border-color 180ms ease',
    },
    table: {
      width: '100%',
      tableLayout: 'fixed' as const,
      borderCollapse: 'collapse' as const,
    },
    headCell: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '0.92rem',
      fontWeight: 500,
      lineHeight: 1.25,
      textAlign: 'left' as const,
      padding: theme.spacing(1.8, 1, 1),
      borderBottom: `1px solid ${colors.border}`,
      position: 'sticky' as const,
      top: 0,
      backgroundColor: colors.surface,
      zIndex: 1,
    },
    metricHeadCell: {
      width: '18%',
    },
    valueHeadCell: {
      width: '14%',
    },
    interpretationHeadCell: {
      width: 'auto',
    },
    statusHeadCell: {
      width: theme.spacing(11),
    },
    bodyCell: {
      color: colors.text,
      fontFamily: pageFontFamily,
      fontSize: '0.8rem',
      fontWeight: 500,
      lineHeight: 1.25,
      padding: theme.spacing(0.8, 1),
      borderBottom: `1px solid ${alpha(colors.text, 0.1)}`,
      verticalAlign: 'middle' as const,
    },
    metricCell: {
      whiteSpace: 'nowrap' as const,
      overflow: 'hidden' as const,
      textOverflow: 'ellipsis' as const,
    },
    valueCell: {
      whiteSpace: 'nowrap' as const,
    },
    interpretationCell: {
      color: colors.textMuted,
      fontFamily: pageFontFamily,
      fontSize: '0.8rem',
      fontWeight: 500,
      lineHeight: 1.4,
      padding: theme.spacing(0.8, 1),
      borderBottom: `1px solid ${alpha(colors.text, 0.1)}`,
      whiteSpace: 'normal' as const,
      wordBreak: 'break-word' as const,
      verticalAlign: 'middle' as const,
    },
    statusCell: {
      whiteSpace: 'nowrap' as const,
      verticalAlign: 'middle' as const,
      textAlign: 'left' as const,
    },
    statusPill: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: theme.spacing(7.6),
      padding: theme.spacing(0.35, 1.1),
      borderRadius: theme.spacing(0.65),
      border: `1px solid ${alpha(colors.textMuted, 0.9)}`,
      backgroundColor: alpha(colors.textMuted, colorMode === 'light' ? 0.1 : 0.22),
      color: colors.textMuted,
      fontFamily: pageFontFamily,
      fontSize: '0.78rem',
      fontWeight: 700,
      lineHeight: 1.1,
    },
    stateContent: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      minHeight: 200,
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
    statusPillBullish: {
      border: `1px solid ${alpha(colors.bullish, 0.9)}`,
      backgroundColor: alpha(colors.bullish, colorMode === 'light' ? 0.1 : 0.22),
      color: colors.bullish,
    },
    statusPillBearish: {
      border: `1px solid ${alpha(colors.bearish, 0.9)}`,
      backgroundColor: alpha(colors.bearish, colorMode === 'light' ? 0.1 : 0.22),
      color: colors.bearish,
    },
    statusPillNeutral: {
      border: `1px solid ${alpha(colors.textMuted, 0.9)}`,
      backgroundColor: alpha(colors.textMuted, colorMode === 'light' ? 0.1 : 0.22),
      color: colors.textMuted,
    },
  };
};

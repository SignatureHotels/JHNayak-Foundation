import { alpha, useTheme } from '@mui/material';
import type { Theme } from '@mui/material';
import type { SystemStyleObject } from '@mui/system';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import type { ChartThemeMode } from './types';

export const useTechnicalChartStyles = (chartThemeMode: ChartThemeMode = 'dark') => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const pageFontFamily = theme.typography.fontFamily;
  const isLightTheme = chartThemeMode === 'light';
  const chartPalette = {
    background: isLightTheme ? '#EEF3F7' : themeColors.black,
    border: isLightTheme
      ? alpha('#1D2939', 0.22)
      : alpha(themeColors.white, 0.12),
    divider: isLightTheme
      ? alpha('#1D2939', 0.16)
      : alpha(themeColors.white, 0.08),
    text: isLightTheme ? '#111827' : themeColors.white,
    secondaryText: isLightTheme ? '#4B5563' : themeColors.textSecondary,
    chipBackground: isLightTheme ? alpha('#D8E2ED', 0.95) : alpha('#465A78', 0.42),
    chipHover: isLightTheme ? alpha('#C7D3E0', 1) : alpha('#465A78', 0.6),
    inactiveChipBackground: isLightTheme
      ? alpha('#E2E8F0', 0.82)
      : alpha('#465A78', 0.18),
    buttonBackground: isLightTheme
      ? alpha('#D5DEE8', 0.96)
      : alpha(themeColors.white, 0.1),
    buttonHover: isLightTheme
      ? alpha('#C4D1DE', 1)
      : alpha(themeColors.white, 0.16),
    activeButton: isLightTheme
      ? alpha(themeColors.lightBlue, 0.24)
      : alpha(themeColors.lightBlue, 0.18),
  };

  const styles = {
    card: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      minHeight: theme.spacing(43),
      padding: theme.spacing(2),
      ...commonStyles.backgroundColor(chartPalette.background),
      border: `1px solid ${chartPalette.border}`,
      ...commonStyles.borderRadius(1),
      boxSizing: 'border-box' as const,
      transition:
        'background-color 180ms ease, border-color 180ms ease, color 180ms ease',
    },
    modalChartCard: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      height: '100%',
      minHeight: 0,
      padding: theme.spacing(2),
      ...commonStyles.backgroundColor(chartPalette.background),
      boxSizing: 'border-box' as const,
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing(1.5),
      marginBottom: theme.spacing(1.5),
    },
    titleRow: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap' as const,
      gap: theme.spacing(1),
      minWidth: 0,
    },
    title: {
      color: chartPalette.secondaryText,
      fontFamily: pageFontFamily,
      fontSize: '0.9rem',
      fontWeight: 600,
      lineHeight: 1.2,
    },
    chip: {
      appearance: 'none',
      border: 'none',
      color: chartPalette.secondaryText,
      fontFamily: pageFontFamily,
      fontSize: '0.8rem',
      fontWeight: 600,
      lineHeight: 1,
      padding: theme.spacing(0.35, 0.75),
      borderRadius: theme.spacing(0.6),
      backgroundColor: chartPalette.chipBackground,
      whiteSpace: 'nowrap' as const,
      cursor: 'pointer',
      '&:hover': {
        color: chartPalette.text,
        backgroundColor: chartPalette.chipHover,
      },
    },
    activeChip: {
      color: chartPalette.secondaryText,
    },
    inactiveChip: {
      color: alpha(chartPalette.secondaryText, 0.48),
      backgroundColor: chartPalette.inactiveChipBackground,
    },
    headerActions: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(0.75),
      flexShrink: 0,
    },
    themeToggle: {
      display: 'flex',
      alignItems: 'center',
      padding: theme.spacing(0.25),
      borderRadius: theme.spacing(0.7),
      border: `1px solid ${chartPalette.border}`,
      backgroundColor: isLightTheme
        ? alpha('#D7E0EA', 0.98)
        : alpha(themeColors.white, 0.06),
    },
    themeToggleButton: {
      appearance: 'none',
      width: theme.spacing(2.7),
      height: theme.spacing(2.45),
      padding: 0,
      display: 'grid',
      placeItems: 'center',
      border: 'none',
      borderRadius: theme.spacing(0.45),
      color: chartPalette.secondaryText,
      backgroundColor: 'transparent',
      cursor: 'pointer',
      transition: 'background-color 160ms ease, color 160ms ease',
      '&:hover': {
        color: chartPalette.text,
        backgroundColor: chartPalette.buttonHover,
      },
    },
    activeThemeToggleButton: {
      color: themeColors.lightBlue,
      backgroundColor: chartPalette.activeButton,
      boxShadow: `inset 0 0 0 1px ${alpha(themeColors.lightBlue, 0.42)}`,
    },
    expandButton: {
      appearance: 'none',
      minWidth: theme.spacing(3.25),
      height: theme.spacing(3),
      flexShrink: 0,
      display: 'grid',
      placeItems: 'center',
      color: chartPalette.text,
      border: `1px solid ${chartPalette.border}`,
      borderRadius: theme.spacing(0.5),
      backgroundColor: chartPalette.buttonBackground,
      fontFamily: pageFontFamily,
      fontSize: '0.78rem',
      fontWeight: 700,
      lineHeight: 1,
      padding: 0,
      cursor: 'pointer',
      '&:hover': {
        borderColor: alpha(themeColors.lightBlue, 0.65),
        color: themeColors.lightBlue,
        backgroundColor: chartPalette.buttonHover,
      },
    },
    summaryRow: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap' as const,
      columnGap: theme.spacing(1),
      rowGap: theme.spacing(0.5),
      marginBottom: theme.spacing(0.75),
    },
    summaryLabel: {
      color: chartPalette.text,
      fontFamily: pageFontFamily,
      fontSize: '0.82rem',
      fontWeight: 600,
      lineHeight: 1.2,
    },
    summaryValue: {
      color: isLightTheme ? '#0284C7' : '#00DDF2',
      fontFamily: pageFontFamily,
      fontSize: '0.82rem',
      fontWeight: 500,
      lineHeight: 1.2,
    },
    positiveValue: {
      color: isLightTheme ? '#059669' : themeColors.green,
    },
    negativeValue: {
      color: isLightTheme ? '#DC2626' : '#FF5252',
    },
    toolbarRow: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap' as const,
      gap: theme.spacing(0.5),
      marginBottom: theme.spacing(0.75),
    },
    toolButton: {
      appearance: 'none',
      width: theme.spacing(3.15),
      height: theme.spacing(3),
      padding: 0,
      display: 'grid',
      placeItems: 'center',
      borderRadius: theme.spacing(0.35),
      color: chartPalette.text,
      backgroundColor: chartPalette.buttonBackground,
      border: 'none',
      fontFamily: pageFontFamily,
      fontSize: '0.75rem',
      fontWeight: 600,
      lineHeight: 1,
      cursor: 'pointer',
      '&:hover': {
        backgroundColor: chartPalette.buttonHover,
      },
    },
    activeToolButton: {
      color: themeColors.lightBlue,
      backgroundColor: chartPalette.activeButton,
      boxShadow: `inset 0 0 0 1px ${alpha(themeColors.lightBlue, 0.5)}`,
      '&:hover': {
        backgroundColor: alpha(themeColors.lightBlue, 0.24),
      },
    },
    movingAverage: {
      fontFamily: pageFontFamily,
      fontSize: '0.78rem',
      fontWeight: 500,
      lineHeight: 1,
      marginLeft: theme.spacing(0.4),
      textShadow: 'none',
    },
    chartWrap: {
      position: 'relative' as const,
      flex: 1,
      minHeight: theme.spacing(36),
      borderTop: `1px solid ${chartPalette.divider}`,
      overflow: 'hidden' as const,
      '& .highcharts-container, & .highcharts-root': {
        width: '100% !important',
        height: '100% !important',
        fontFamily: `${pageFontFamily} !important`,
      },
      '& .highcharts-background': {
        fill: `${chartPalette.background} !important`,
      },
      '& .highcharts-tooltip text': {
        fill: `${chartPalette.text} !important`,
      },
      '& .highcharts-navigator-outline, & .highcharts-scrollbar-track': {
        stroke: `${chartPalette.border} !important`,
      },
    },
    modalPaper: {
      width: 'calc(100vw - 48px)',
      height: 'calc(100vh - 48px)',
      maxWidth: 'none',
      maxHeight: 'none',
      margin: theme.spacing(3),
      ...commonStyles.backgroundColor(chartPalette.background),
      border: `1px solid ${chartPalette.border}`,
      ...commonStyles.borderRadius(1),
      overflow: 'hidden',
    },
    modalContent: {
      width: '100%',
      height: '100%',
      padding: 0,
      overflow: 'hidden',
    },
    emptyState: {
      position: 'absolute' as const,
      inset: 0,
      display: 'grid',
      placeItems: 'center',
      color: chartPalette.secondaryText,
      fontFamily: pageFontFamily,
      fontSize: '0.85rem',
      fontWeight: 500,
      pointerEvents: 'none' as const,
    },
  } satisfies Record<string, SystemStyleObject<Theme>>;

  return styles;
};

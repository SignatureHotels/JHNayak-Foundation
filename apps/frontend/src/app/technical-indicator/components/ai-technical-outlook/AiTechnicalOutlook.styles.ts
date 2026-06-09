import { alpha, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAiTechnicalOutlookStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const pageFontFamily = theme.typography.fontFamily;

  return {
    card: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      height: '100%',
      minHeight: theme.spacing(43),
      padding: theme.spacing(2.25),
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.12)}`,
      ...commonStyles.borderRadius(1),
      boxSizing: 'border-box' as const,
    },
    title: {
      color: themeColors.white,
      fontFamily: pageFontFamily,
      fontSize: '1rem',
      fontWeight: 600,
      lineHeight: 1.25,
      marginBottom: theme.spacing(3),
    },
    confidenceHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.spacing(1.5),
      marginBottom: theme.spacing(0.9),
    },
    label: {
      color: themeColors.textSecondary,
      fontFamily: pageFontFamily,
      fontSize: '0.82rem',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    confidenceValue: {
      color: themeColors.green,
      fontFamily: pageFontFamily,
      fontSize: '1rem',
      fontWeight: 700,
      lineHeight: 1,
    },
    progressTrack: {
      width: '100%',
      height: theme.spacing(0.7),
      borderRadius: theme.spacing(1),
      backgroundColor: '#465161',
      overflow: 'hidden' as const,
      marginBottom: theme.spacing(2.5),
    },
    progressFill: (confidence: number) => ({
      width: `${Math.max(0, Math.min(confidence, 100))}%`,
      height: '100%',
      backgroundColor: themeColors.white,
      borderRadius: theme.spacing(1),
    }),
    section: {
      marginTop: theme.spacing(2),
    },
    sectionHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(1),
      marginBottom: theme.spacing(1.2),
    },
    sectionIcon: (color: string) => ({
      width: theme.spacing(2),
      height: theme.spacing(2),
      display: 'grid',
      placeItems: 'center',
      color,
      fontFamily: pageFontFamily,
      fontSize: '0.85rem',
      fontWeight: 700,
      lineHeight: 1,
    }),
    bodyText: {
      color: themeColors.white,
      fontFamily: pageFontFamily,
      fontSize: '0.78rem',
      fontWeight: 500,
      lineHeight: 1.25,
    },
    list: {
      ...commonStyles.flexColumnGap(0.8),
      margin: 0,
      padding: 0,
      listStyle: 'none',
    },
    listItem: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: theme.spacing(0.8),
      color: themeColors.white,
      fontFamily: pageFontFamily,
      fontSize: '0.78rem',
      fontWeight: 500,
      lineHeight: 1.3,
    },
    bullet: {
      width: theme.spacing(0.5),
      height: theme.spacing(0.5),
      flexShrink: 0,
      marginTop: theme.spacing(0.65),
      borderRadius: '50%',
      backgroundColor: themeColors.green,
    },
    divider: {
      height: '1px',
      backgroundColor: alpha(themeColors.white, 0.1),
      marginTop: theme.spacing(2.2),
      marginBottom: theme.spacing(2),
    },
    actionBox: {
      marginTop: 'auto',
      padding: theme.spacing(1.4),
      border: `1px solid ${alpha(themeColors.lightBlue, 0.45)}`,
      borderRadius: theme.spacing(0.5),
      backgroundColor: alpha(themeColors.lightBlue, 0.08),
    },
    actionTitle: {
      color: themeColors.textSecondary,
      fontFamily: pageFontFamily,
      fontSize: '0.72rem',
      fontWeight: 600,
      lineHeight: 1,
      textTransform: 'uppercase' as const,
      marginBottom: theme.spacing(1),
    },
    actionText: {
      color: themeColors.white,
      fontFamily: pageFontFamily,
      fontSize: '0.82rem',
      fontWeight: 500,
      lineHeight: 1.25,
    },
    actionWord: {
      color: themeColors.green,
      fontWeight: 700,
    },
  };
};

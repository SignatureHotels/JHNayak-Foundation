import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useRelationshipDetailsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box' as const,
      flex: 1,
      minHeight: 0,
      height: '100%',
      display: 'flex',
      flexDirection: 'column' as const,
      gap: theme.spacing(2),
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      padding: theme.spacing(2.5),
      overflowY: 'auto' as const,
      overflowX: 'hidden' as const,
    },
    eyebrow: {
      color: themeColors.warning,
      fontSize: theme.typography.caption.fontSize,
      fontWeight: 600,
      textTransform: 'uppercase' as const,
      letterSpacing: '0.04em',
    },
    title: {
      color: themeColors.white,
      fontWeight: 700,
      lineHeight: 1.3,
    },
    section: {
      ...commonStyles.flexColumnGap(1),
    },
    sectionTitle: {
      color: themeColors.white,
      fontWeight: 600,
      lineHeight: 1.5,
    },
    sectionBody: {
      color: themeColors.textSecondary,
      lineHeight: 1.75,
      fontSize: theme.typography.body2.fontSize,
    },
    metaList: {
      ...commonStyles.flexColumnGap(0),
      borderTop: `1px solid ${alpha(themeColors.white, 0.08)}`,
    },
    metaRow: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: theme.spacing(2),
      padding: `${theme.spacing(1.4)} 0`,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.08)}`,
    },
    metaLabel: {
      color: themeColors.textSecondary,
      fontSize: theme.typography.body2.fontSize,
    },
    metaValue: {
      color: themeColors.white,
      fontWeight: 600,
      fontSize: theme.typography.body2.fontSize,
      textAlign: 'right' as const,
    },
    relationshipsList: {
      ...commonStyles.flexColumnGap(0),
      borderTop: `1px solid ${alpha(themeColors.white, 0.08)}`,
    },
    relationshipRow: {
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: theme.spacing(2),
      padding: `${theme.spacing(1.5)} 0`,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.08)}`,
      cursor: 'pointer',
      '&:hover .relationship-value': {
        color: themeColors.lightBlue,
      },
    },
    relationshipLabel: {
      color: themeColors.textSecondary,
      fontSize: theme.typography.body2.fontSize,
      flex: '0 1 48%',
    },
    relationshipValue: {
      color: themeColors.white,
      fontWeight: 600,
      fontSize: theme.typography.body2.fontSize,
      textAlign: 'right' as const,
      flex: '0 1 48%',
    },
    evidenceBox: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      border: `1px solid ${alpha(themeColors.white, 0.08)}`,
      ...commonStyles.borderRadius(0.75),
      padding: theme.spacing(1.75),
      color: themeColors.textSecondary,
      fontSize: theme.typography.body2.fontSize,
      lineHeight: 1.8,
      whiteSpace: 'pre-wrap' as const,
      maxHeight: theme.spacing(28),
      overflowY: 'auto' as const,
    },
    emptyRelationships: {
      color: themeColors.textSecondary,
      paddingTop: theme.spacing(1),
    },
    sourceLink: {
      color: themeColors.lightBlue,
      fontSize: theme.typography.body2.fontSize,
      fontWeight: 600,
      textDecoration: 'none',
      wordBreak: 'break-word' as const,
      '&:hover': {
        textDecoration: 'underline',
      },
    },
  };
};

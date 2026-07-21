import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useRelationshipGraphStyles = () => {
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
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      overflow: 'hidden',
    },
    canvas: {
      flex: 1,
      minHeight: 0,
      width: '100%',
      position: 'relative' as const,
      backgroundColor: themeColors.grey1,
      backgroundImage: `
        radial-gradient(${alpha(themeColors.white, 0.05)} 1px, transparent 1px)
      `,
      backgroundSize: `${theme.spacing(2.5)} ${theme.spacing(2.5)}`,
    },
    cyMount: {
      position: 'absolute' as const,
      inset: 0,
      width: '100%',
      height: '100%',
    },
    emptyState: {
      position: 'absolute' as const,
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: themeColors.textSecondary,
      textAlign: 'center' as const,
      padding: theme.spacing(3),
      pointerEvents: 'none' as const,
      zIndex: 1,
    },
    emptyStateTitle: {
      color: alpha(themeColors.white, 0.78),
      fontWeight: 600,
    },
    legend: {
      display: 'flex',
      flexWrap: 'wrap' as const,
      alignItems: 'center',
      gap: theme.spacing(1.5),
      padding: `${theme.spacing(1.25)} ${theme.spacing(2)}`,
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      backgroundColor: themeColors.black,
    },
    legendItem: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing(0.75),
    },
    legendDot: {
      width: theme.spacing(1),
      height: theme.spacing(1),
      borderRadius: '50%',
      flexShrink: 0,
    },
    legendLabel: {
      color: themeColors.white,
      fontSize: theme.typography.caption.fontSize,
      whiteSpace: 'nowrap' as const,
    },
    noDataHint: {
      marginTop: theme.spacing(1),
      color: alpha(themeColors.white, 0.5),
    },
  };
};

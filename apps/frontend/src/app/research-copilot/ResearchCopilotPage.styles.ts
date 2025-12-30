import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export type LayoutMode = 'split' | 'summary-expanded' | 'copilot-expanded';

export const useResearchCopilotPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    /** Page container */
    container: {
      ...commonStyles.mt(2),
      display: 'flex',
      flexDirection: 'column' as const,
      height: 'calc(100vh - 310px)',
      minHeight: 600,
      overflow: 'hidden',
      boxSizing: 'border-box' as const,
    },

    /** Holds the big card */
    content: {
      flex: 1,
      display: 'flex',
      overflow: 'hidden',
      gap: theme.spacing(2),
    },

    /** OUTER card (not used anymore if we separate) */
    wrapper: {
      flex: 1,
      display: 'flex',
      borderRadius: theme.spacing(2),
      border: `1px solid ${alpha(themeColors.white, 0.12)}`,
      overflow: 'hidden',
      backgroundColor: themeColors.grey1,
    },

    /** LEFT panel */
    leftContainer: (mode: LayoutMode) => ({
      flex: 1,
      display: mode === 'copilot-expanded' ? 'none' : 'flex',
      flexDirection: 'column' as const,
      padding: theme.spacing(2),
      overflow: 'hidden',
      backgroundColor: themeColors.grey1,
      border: `1px solid ${alpha(themeColors.white, 0.12)}`,
      borderRadius: theme.spacing(2),
    }),

    /** Vertical divider (not used with gap) */
    divider: {
      width: '1px',
      backgroundColor: alpha(themeColors.white, 0.15),
    },

    /** RIGHT panel */
    rightContainer: (mode: LayoutMode) => ({
      flex: 1,
      display: mode === 'summary-expanded' ? 'none' : 'flex',
      flexDirection: 'column' as const,
      padding: theme.spacing(2),
      overflow: 'hidden',
      backgroundColor: themeColors.black,
      border: `1px solid ${alpha(themeColors.white, 0.12)}`,
      borderRadius: theme.spacing(2),
    }),
  };
};

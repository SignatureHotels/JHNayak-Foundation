import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export type LayoutMode = 'split' | 'summary-expanded' | 'copilot-expanded';

export const useResearchCopilotPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const gap = theme.spacing(2); // 16px

  return {
    container: {
      ...commonStyles.mt(26),
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      height: 'calc(100vh - 140px)', // Constrain height to force internal scrolling
      minHeight: 0,
      ...commonStyles.paddingBottom(6), // Add gap below
    },
    content: {
      ...commonStyles.flexRowGap(2),
      width: '100%',
      flex: 1,
      display: 'flex',
      alignItems: 'stretch',
    },
    leftContainer: (mode: LayoutMode) => ({
      width: mode === 'split' ? `calc((100% - ${gap}) / 2)` : '100%',
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      flexDirection: 'column' as const,
      display: mode === 'copilot-expanded' ? 'none' : 'flex',
      height: '100%',
      overflow: 'hidden',
      ...commonStyles.padding(2),
      boxSizing: 'border-box' as const,
    }),
    rightContainer: (mode: LayoutMode) => ({
      width: mode === 'split' ? `calc((100% - ${gap}) / 2)` : '100%',
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      flexDirection: 'column' as const,
      display: mode === 'summary-expanded' ? 'none' : 'flex',
      height: '100%',
      overflow: 'hidden',
      ...commonStyles.padding(2),
      boxSizing: 'border-box' as const,
    }),
  };
};


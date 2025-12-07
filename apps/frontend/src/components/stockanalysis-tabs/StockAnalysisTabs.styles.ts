import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useStockAnalysisTabsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      position: 'relative',
    },
    dottedLine: {
      width: '100%',
      height: theme.spacing(0.125), // 1px
      backgroundImage: `repeating-linear-gradient(to right, ${alpha(themeColors.primaryButtonBackground, 0.5)} 0px, ${alpha(themeColors.primaryButtonBackground, 0.5)} 2px, transparent 2px, transparent 4px)`,
    },
    tabsContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(1.5, 0, 2, 0), // Extra bottom padding for underline
      position: 'relative',
      overflow: 'visible',
    },
    tab: (isActive: boolean) => ({
      color: isActive ? themeColors.primaryButtonBackground : alpha(themeColors.white, 0.7),
      textTransform: 'none' as const,
      padding: `${theme.spacing(1.5)} ${theme.spacing(3)}`,
      borderRadius: theme.spacing(125), // Pill shape (1000px)
      minHeight: theme.spacing(5), // 40px - increased to match NavigationTab
      border: isActive
        ? `1px solid ${alpha(themeColors.primaryButtonBackground, 0.5)}`
        : '1px solid transparent',
      background: 'transparent',
      position: 'relative' as const,
      minWidth: 'auto',
      transition: 'all 0.3s ease',
      // fontSize, fontWeight, and fontFamily handled by Button component (Typography variant="body1")
      '&::after': isActive
        ? {
            content: '""',
            position: 'absolute',
            bottom: theme.spacing(-1),
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'calc(100% - 8px)',
            height: theme.spacing(0.25), // 2px
            backgroundColor: themeColors.primaryButtonBackground,
            borderRadius: theme.spacing(0.125), // 1px
          }
        : {},
      '&:hover': {
        color: isActive ? themeColors.primaryButtonBackground : alpha(themeColors.white, 0.9),
        border: isActive
          ? `1px solid ${alpha(themeColors.primaryButtonBackground, 0.6)}`
          : `1px solid ${alpha(themeColors.primaryButtonBackground, 0.2)}`,
      },
    }),
  };
};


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
      height: '1px',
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
      borderRadius: '1000px', // Pill shape
      minHeight: theme.spacing(5), // 40px - increased to match NavigationTab
      border: isActive
        ? `1px solid ${alpha(themeColors.primaryButtonBackground, 0.5)}`
        : '1px solid transparent',
      background: 'transparent',
      position: 'relative' as const,
      minWidth: 'auto',
      transition: 'all 0.3s ease',
      fontSize: (theme.typography.body1.fontSize || '16px') as string,
      fontWeight: (isActive 
        ? (theme.typography.button.fontWeight || 500)
        : (theme.typography.body2.fontWeight || 400)) as number,
      fontFamily: (theme.typography.fontFamily || 'Golos Text, sans-serif') as string,
      '&::after': isActive
        ? {
            content: '""',
            position: 'absolute',
            bottom: theme.spacing(-1),
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'calc(100% - 8px)',
            height: '2px',
            backgroundColor: themeColors.primaryButtonBackground,
            borderRadius: '1px',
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


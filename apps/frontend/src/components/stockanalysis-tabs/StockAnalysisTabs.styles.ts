import { useTheme } from '@mui/material';
import { themeColors } from '../../theme/palette';

export const useStockAnalysisTabsStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      position: 'relative',
    },
    dottedLine: {
      width: '100%',
      height: '1px',
      backgroundImage: 'repeating-linear-gradient(to right, rgba(45, 202, 255, 0.5) 0px, rgba(45, 202, 255, 0.5) 2px, transparent 2px, transparent 4px)',
    },
    tabsContainer: {
      display: 'flex',
      gap: theme.spacing(2),
      alignItems: 'center',
      padding: theme.spacing(1.5, 0, 2, 0), // Extra bottom padding for underline
      position: 'relative',
      overflow: 'visible',
    },
    tab: (isActive: boolean) => ({
      color: isActive ? 'rgba(45, 202, 255, 1)' : 'rgba(255, 255, 255, 0.7)',
      textTransform: 'none' as const,
      padding: theme.spacing(1, 2),
      borderRadius: '1000px',
      height: '34px',
      border: isActive
        ? '1px solid rgba(45, 202, 255, 0.5)'
        : '1px solid transparent',
      background: 'transparent',
      position: 'relative',
      minWidth: 'auto',
      transition: 'all 0.3s ease',
      fontWeight: isActive ? 500 : 400,
      '&::after': isActive
        ? {
            content: '""',
            position: 'absolute',
            bottom: '-8px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'calc(100% - 8px)',
            height: '2px',
            backgroundColor: 'rgba(45, 202, 255, 1)',
            borderRadius: '1px',
          }
        : {},
      '&:hover': {
        color: isActive ? 'rgba(45, 202, 255, 1)' : 'rgba(255, 255, 255, 0.9)',
        border: isActive
          ? '1px solid rgba(45, 202, 255, 0.6)'
          : '1px solid rgba(45, 202, 255, 0.2)',
      },
    }),
  };
};


import { useTheme } from '@mui/material';
import { themeColors } from '../../theme/palette';

export const useNavigationTabStyles = () => {
  const theme = useTheme();
  return {
    root: {
      backgroundColor: themeColors.black,
      width: '100%',
    },
    container: {
      display: 'flex',
      gap: theme.spacing(2),
      paddingY: theme.spacing(1.5),
    },
    flexContainer: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%',
    },
    tabButton: {
      padding: `${theme.spacing(1)} ${theme.spacing(2)}`,
      borderRadius: theme.spacing(0.75),
      border: '1px solid transparent',
      backgroundColor: 'transparent',
      cursor: 'pointer',
      position: 'relative',
      minWidth: 'auto',
      textTransform: 'none',
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
      },
    },
    activeTabButton: {
      border: `1px solid ${themeColors.lightBlue}`,
      color: themeColors.lightBlue,
      '&::after': {
        content: '""',
        position: 'absolute',
        bottom: theme.spacing(-2),
        left: -1,
        right: -1,
        height: '2px',
        backgroundColor: themeColors.lightBlue,
        borderRadius: '0 0 2px 2px',
      },
    },
    inactiveTabButton: {
      color: themeColors.textSecondary,
    },
  };
};


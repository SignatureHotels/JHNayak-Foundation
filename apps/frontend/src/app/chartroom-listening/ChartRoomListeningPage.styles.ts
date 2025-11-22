import { useTheme } from '@mui/material';
import { themeColors } from '../../theme/palette';

export const useChartRoomListeningStyles = () => {
  const theme = useTheme();

  return {
    pageContainer: {
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: themeColors.grey1,
      minHeight: '100vh',
      paddingTop: theme.spacing(2),
      paddingBottom: theme.spacing(2),
    },
    contentContainer: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: 0,
      gap: theme.spacing(3),
      maxWidth: '1400px',
      margin: '0 auto',
      width: '100%',
    },
    mainContent: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(3),
      alignItems: 'flex-start',
      flex: 1,
      minHeight: 0,
    },
    rightContent: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minWidth: 0,
      minHeight: 0,
      gap: theme.spacing(3),
    },
    bottomRightContent: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(3),
      alignItems: 'flex-start',
    },
    topRow: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(3),
      alignItems: 'flex-start',
      width: '100%',
    },
    leftColumn: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(3),
    },
    rightColumn: {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing(3),
    },
  };
};


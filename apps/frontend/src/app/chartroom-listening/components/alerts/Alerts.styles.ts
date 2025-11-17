import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';

export const useAlertsStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '339px',
      height: '401px',
      backgroundColor: ComponentColors.BG_BLACK,
      minHeight: 0,
    },
    header: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: theme.spacing(1.5, 2),
      borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    headerLeft: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    alertIconContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '20px',
      height: '20px',
    },
    headerTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '14px',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    headerRight: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing(1),
    },
    alertsCount: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '12px',
      fontWeight: 400,
    },
    separator: {
      width: '1px',
      height: '12px',
      backgroundColor: ComponentColors.BORDER_DEFAULT,
    },
    alertsContainer: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: 0,
      overflowY: 'auto',
      // Hide scrollbar
      '&::-webkit-scrollbar': {
        display: 'none',
      },
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
    },
    alertItem: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing(1),
      padding: theme.spacing(1.5, 2),
    },
    alertIconCircle: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '24px',
      height: '24px',
      borderRadius: '50%',
      backgroundColor: ComponentColors.BG_GREY1,
      flexShrink: 0,
    },
    alertMessage: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '13px',
      fontWeight: 400,
      lineHeight: 1.4,
      flex: 1,
      minWidth: 0,
    },
  };
};


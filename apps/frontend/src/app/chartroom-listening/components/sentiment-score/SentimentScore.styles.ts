import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';

export const useSentimentScoreStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '656px',
      height: '541px',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: ComponentColors.BG_BLACK,
      minHeight: 0,
    },
    borderColor: ComponentColors.BORDER_DEFAULT,
    header: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing(2, 3),
      borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    title: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    chartContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
      minHeight: 0,
      padding: theme.spacing(2, 3),
    },
    chartPlaceholder: {
      color: ComponentColors.TEXT_WHITE_70,
      fontSize: '14px',
      fontWeight: 400,
      textAlign: 'center',
    },
    content: {
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: 0,
      padding: theme.spacing(2, 3),
    },
  };
};


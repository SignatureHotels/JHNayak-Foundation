import { useTheme } from '@mui/material';
import { ComponentColors } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';

export const useWordCloudStyles = () => {
  const theme = useTheme();

  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      width: '656px',
      backgroundColor: ComponentColors.BG_BLACK,
      height: '261px',
    },
    header: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: theme.spacing(2, 3),
    },
    headerTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    copyButton: {
      color: ComponentColors.TEXT_WHITE,
      padding: theme.spacing(0.5),
      '&:hover': {
        backgroundColor: ComponentColors.BG_GREY1,
      },
    },
    wordCloudContainer: {
      display: 'flex',
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'flex-start',
      alignContent: 'flex-start',
      gap: theme.spacing(1, 1.5),
      padding: theme.spacing(2, 3),
      flex: 1,
      minHeight: 0,
      overflow: 'hidden',
      height: 'calc(100% - 64px)', // Subtract header height
    },
    word: (size: 'large' | 'medium' | 'small', color: 'white' | 'red') => ({
      color: color === 'red' ? themeColors.red : ComponentColors.TEXT_WHITE,
      fontWeight: 400,
      lineHeight: 1.2,
      cursor: 'default',
      whiteSpace: 'nowrap',
      ...(size === 'large' && {
        fontSize: '28px',
        fontWeight: 500,
      }),
      ...(size === 'medium' && {
        fontSize: '18px',
        fontWeight: 400,
      }),
      ...(size === 'small' && {
        fontSize: '14px',
        fontWeight: 400,
      }),
    }),
  };
};


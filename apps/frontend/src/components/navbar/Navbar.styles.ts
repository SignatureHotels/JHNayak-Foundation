import { themeColors } from '../../theme/palette';
import { useTheme } from '@mui/material';

export const useNavbarStyles = () => {
  const theme = useTheme();
  return {
    root: {
      display: 'block',
      height: theme.spacing(8),
      backgroundColor: themeColors.grey2,
    },
    navbarFlex: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      height: '100%',
    },
    logo: {
      objectFit: 'contain',
      display: 'flex',
      alignItems: 'center',
    },
  };
};

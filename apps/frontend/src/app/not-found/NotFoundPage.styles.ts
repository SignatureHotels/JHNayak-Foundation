import { themeColors } from '../../theme/palette';

export const useNotFoundPageStyles = () => {
  return {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: themeColors.black,
      color: themeColors.white,
      padding: 4,
    },
    title: {
      fontSize: '72px',
      fontWeight: 700,
      marginBottom: 2,
    },
    subtitle: {
      marginBottom: 2,
    },
    description: {
      marginBottom: 4,
      opacity: 0.7,
    },
    button: {
      backgroundColor: themeColors.lightBlue,
      color: themeColors.white,
      '&:hover': {
        backgroundColor: themeColors.lightBlue,
        opacity: 0.9,
      },
    },
  };
};


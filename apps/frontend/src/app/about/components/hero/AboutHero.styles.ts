import { useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import {
  fontFamilies,
  useCommonStyles,
} from '../../../../assets/styles/commonStyles';

export const useAboutHeroStyles = (backgroundImage: string) => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      position: 'relative' as const,
      width: '100%',
      maxWidth: '100%',
      minWidth: 0,
      minHeight: {
        xs: 360,
        sm: 420,
        md: 480,
      },
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundImage: `linear-gradient(rgba(27, 67, 50, 0.45), rgba(27, 67, 50, 0.45)), url(${backgroundImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      px: { xs: 2, sm: 3, md: 4 },
      py: { xs: 8, md: 10 },
    },
    content: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.flexAlignCenter,
      maxWidth: 820,
      textAlign: 'center' as const,
      zIndex: 1,
    },
    headline: {
      fontFamily: fontFamilies.headline,
      fontWeight: 600,
      fontSize: 'clamp(1.75rem, 4vw, 3rem)',
      lineHeight: 1.2,
      color: themeColors.white,
      m: 0,
      textShadow: '0 2px 16px rgba(0,0,0,0.25)',
    },
    tagline: {
      fontFamily: fontFamilies.body,
      fontWeight: 400,
      fontSize: { xs: '0.9375rem', md: '1.0625rem' },
      lineHeight: 1.6,
      color: themeColors.white,
      maxWidth: 640,
      m: 0,
      opacity: 0.95,
      [theme.breakpoints.down('sm')]: {
        fontSize: '0.875rem',
      },
    },
  };
};

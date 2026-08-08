import { themeColors } from '../../../../theme/palette';
import { fontFamilies } from '../../../../assets/styles/commonStyles';

export const useProgramsHeroStyles = (backgroundImage: string) => {
  return {
    root: {
      position: 'relative' as const,
      width: '100%',
      minHeight: { xs: 420, md: 560 },
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      px: { xs: 2, sm: 3, md: 4 },
      py: { xs: 8, md: 10 },
      backgroundImage: `linear-gradient(rgba(0, 63, 43, 0.72), rgba(0, 63, 43, 0.82)), url(${backgroundImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    },
    content: {
      width: '100%',
      maxWidth: 820,
      textAlign: 'center' as const,
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      gap: { xs: 2, md: 2.5 },
    },
    headline: {
      fontFamily: fontFamilies.headline,
      fontWeight: 600,
      fontSize: 'clamp(2rem, 5vw, 4rem)',
      lineHeight: 1.15,
      color: themeColors.white,
      m: 0,
      textShadow: '0 2px 18px rgba(0,0,0,0.25)',
    },
    tagline: {
      fontFamily: fontFamilies.body,
      fontSize: { xs: '1rem', md: '1.125rem' },
      lineHeight: 1.65,
      color: themeColors.white,
      maxWidth: 720,
      m: 0,
      opacity: 0.95,
    },
  };
};

import { themeColors } from '../../theme/palette';
import { fontFamilies } from '../../assets/styles/commonStyles';

const linePattern = `repeating-linear-gradient(45deg, rgba(27, 67, 50, 0.06) 0, rgba(27, 67, 50, 0.06) 1px, transparent 1px, transparent 14px)`;

export const useImpactPageStyles = () => {
  return {
    main: {
      width: '100%',
      minWidth: 0,
      backgroundColor: themeColors.pageBackground,
    },
    intro: {
      width: '100%',
      minHeight: { xs: 'auto', md: 'calc(100vh - 72px)' },
      px: { xs: 2, sm: 3, md: 4 },
      py: { xs: 6, sm: 8, md: 12 },
      backgroundColor: themeColors.pageBackground,
      backgroundImage: linePattern,
      display: 'flex',
      alignItems: 'center',
    },
    introContainer: {
      width: '100%',
      maxWidth: 1280,
      mx: 'auto',
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', md: '0.82fr 1.18fr' },
      gap: { xs: 4, md: 7, lg: 8 },
      alignItems: 'center',
    },
    copy: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: { xs: 2.25, md: 3 },
      maxWidth: 560,
    },
    headline: {
      fontFamily: fontFamilies.headline,
      fontWeight: 600,
      fontSize: 'clamp(2.25rem, 5.4vw, 4.8rem)',
      lineHeight: 1.08,
      color: themeColors.primary,
      m: 0,
    },
    body: {
      fontFamily: fontFamilies.body,
      fontWeight: 400,
      fontSize: { xs: '1rem', md: '1.125rem' },
      lineHeight: 1.65,
      color: themeColors.neutralMid,
      m: 0,
      maxWidth: 560,
    },
    media: {
      width: '100%',
      minWidth: 0,
    },
    image: {
      width: '100%',
      height: { xs: 320, sm: 420, md: 560 },
      objectFit: 'cover' as const,
      display: 'block',
      borderRadius: 3,
      boxShadow: '0 20px 48px rgba(27, 67, 50, 0.12)',
    },
    quoteBand: {
      width: '100%',
      backgroundColor: themeColors.primary,
      px: { xs: 2, sm: 3, md: 4 },
      py: { xs: 5, md: 6 },
    },
    quoteContainer: {
      width: '100%',
      maxWidth: 1120,
      mx: 'auto',
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      textAlign: 'center' as const,
      gap: 1.5,
    },
    quoteText: {
      fontFamily: fontFamilies.headline,
      fontWeight: 600,
      fontSize: { xs: '1.75rem', sm: '2.25rem', md: '3rem' },
      lineHeight: 1.18,
      color: themeColors.white,
      m: 0,
      maxWidth: 980,
    },
    quoteAttribution: {
      fontFamily: fontFamilies.label,
      fontWeight: 600,
      fontSize: '0.8125rem',
      letterSpacing: '0.08em',
      textTransform: 'uppercase' as const,
      color: 'rgba(255, 255, 255, 0.74)',
      m: 0,
    },
  };
};

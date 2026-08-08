import { themeColors } from '../../../../theme/palette';
import { fontFamilies } from '../../../../assets/styles/commonStyles';

export const useOurStoryStyles = () => {
  return {
    section: {
      width: '100%',
      backgroundColor: 'transparent',
      py: { xs: 5, sm: 6, md: 8, lg: 10 },
      px: { xs: 2, sm: 3, md: 4 },
    },
    container: {
      width: '100%',
      maxWidth: 1200,
      mx: 'auto',
      display: 'grid',
      gridTemplateColumns: {
        xs: '1fr',
        md: 'minmax(0, 1.05fr) minmax(0, 0.95fr)',
      },
      gap: { xs: 3.5, sm: 4, md: 5, lg: 6 },
      alignItems: 'center',
    },
    content: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: { xs: 2, md: 2.5 },
      maxWidth: { xs: '100%', md: 560 },
    },
    eyebrow: {
      fontFamily: fontFamilies.label,
      fontWeight: 500,
      fontSize: '0.75rem',
      letterSpacing: '0.14em',
      textTransform: 'uppercase' as const,
      color: themeColors.primary,
    },
    heading: {
      fontFamily: fontFamilies.headline,
      fontWeight: 600,
      fontSize: 'clamp(1.5rem, 3.5vw, 2.5rem)',
      lineHeight: 1.2,
      color: themeColors.primary,
    },
    body: {
      fontFamily: fontFamilies.body,
      fontWeight: 400,
      fontSize: { xs: '0.9375rem', md: '1rem' },
      lineHeight: 1.7,
      color: themeColors.neutralMid,
    },
    quote: {
      borderLeft: `4px solid ${themeColors.primary}`,
      pl: { xs: 2, md: 2.5 },
      py: 0.5,
      fontFamily: fontFamilies.body,
      fontStyle: 'italic',
      fontWeight: 400,
      fontSize: { xs: '0.9375rem', md: '1rem' },
      lineHeight: 1.7,
      color: themeColors.neutralMid,
    },
    cta: {
      alignSelf: 'flex-start',
      mt: 1,
      backgroundColor: themeColors.primary,
      color: themeColors.white,
      border: `1px solid ${themeColors.primary}`,
      borderRadius: 10,
      px: { xs: 2.5, md: 3 },
      py: 1.5,
      fontFamily: fontFamilies.label,
      fontWeight: 600,
      fontSize: '0.8125rem',
      letterSpacing: '0.08em',
      textTransform: 'uppercase' as const,
      '&:hover': {
        backgroundColor: themeColors.primaryMid,
        borderColor: themeColors.primaryMid,
      },
    },
    media: {
      width: '100%',
      borderRadius: { xs: 3, md: 5 },
      overflow: 'hidden',
      aspectRatio: { xs: '4 / 3', md: '4 / 5' },
      maxHeight: { xs: 360, md: 560 },
    },
    image: {
      width: '100%',
      height: '100%',
      objectFit: 'cover' as const,
      display: 'block',
    },
  };
};

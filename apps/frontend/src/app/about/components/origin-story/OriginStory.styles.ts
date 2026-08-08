import { themeColors } from '../../../../theme/palette';
import { fontFamilies } from '../../../../assets/styles/commonStyles';

export const useOriginStoryStyles = () => {
  return {
    section: {
      width: '100%',
      backgroundColor: 'transparent',
      py: { xs: 4, sm: 4.5, md: 5.5, lg: 6 },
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
    heading: {
      fontFamily: fontFamilies.headline,
      fontWeight: 600,
      fontSize: 'clamp(1.5rem, 3.5vw, 2.5rem)',
      lineHeight: 1.2,
      color: themeColors.primary,
      m: 0,
    },
    body: {
      fontFamily: fontFamilies.body,
      fontWeight: 400,
      fontSize: { xs: '0.9375rem', md: '1rem' },
      lineHeight: 1.7,
      color: themeColors.neutralMid,
      m: 0,
    },
    media: {
      width: '100%',
      minWidth: 0,
    },
    image: {
      width: '100%',
      height: { xs: 260, sm: 320, md: 400 },
      objectFit: 'cover' as const,
      borderRadius: 3,
      display: 'block',
    },
  };
};

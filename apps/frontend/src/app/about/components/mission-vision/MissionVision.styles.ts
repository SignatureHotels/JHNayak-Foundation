import { themeColors } from '../../../../theme/palette';
import { fontFamilies } from '../../../../assets/styles/commonStyles';

export const useMissionVisionStyles = () => {
  return {
    section: {
      width: '100%',
      backgroundColor: 'transparent',
      pb: { xs: 4, sm: 5, md: 6 },
      px: { xs: 2, sm: 3, md: 4 },
    },
    container: {
      width: '100%',
      maxWidth: 1200,
      mx: 'auto',
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
      gap: { xs: 2.5, md: 3 },
    },
    cardLight: {
      backgroundColor: themeColors.white,
      borderRadius: 3,
      borderTop: `4px solid ${themeColors.primary}`,
      p: { xs: 3, md: 4 },
      display: 'flex',
      flexDirection: 'column' as const,
      gap: 2,
      boxShadow: '0 8px 24px rgba(27, 67, 50, 0.06)',
      minHeight: { md: 280 },
    },
    cardDark: {
      backgroundColor: themeColors.primary,
      borderRadius: 3,
      p: { xs: 3, md: 4 },
      display: 'flex',
      flexDirection: 'column' as const,
      gap: 2,
      boxShadow: '0 8px 24px rgba(27, 67, 50, 0.18)',
      minHeight: { md: 280 },
    },
    iconWrapLight: {
      width: 48,
      height: 48,
      borderRadius: '50%',
      backgroundColor: themeColors.primaryPale,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconWrapDark: {
      width: 48,
      height: 48,
      borderRadius: '50%',
      backgroundColor: 'rgba(255,255,255,0.12)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleLight: {
      fontFamily: fontFamilies.headline,
      fontWeight: 600,
      fontSize: { xs: '1.35rem', md: '1.5rem' },
      color: themeColors.primary,
      m: 0,
    },
    titleDark: {
      fontFamily: fontFamilies.headline,
      fontWeight: 600,
      fontSize: { xs: '1.35rem', md: '1.5rem' },
      color: themeColors.white,
      m: 0,
    },
    bodyLight: {
      fontFamily: fontFamilies.body,
      fontSize: { xs: '0.9375rem', md: '1rem' },
      lineHeight: 1.7,
      color: themeColors.neutralMid,
      m: 0,
    },
    bodyDark: {
      fontFamily: fontFamilies.body,
      fontSize: { xs: '0.9375rem', md: '1rem' },
      lineHeight: 1.7,
      color: 'rgba(255,255,255,0.92)',
      m: 0,
    },
  };
};

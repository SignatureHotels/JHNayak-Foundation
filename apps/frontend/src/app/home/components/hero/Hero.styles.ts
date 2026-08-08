import { keyframes, useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import {
  fontFamilies,
  useCommonStyles,
} from '../../../../assets/styles/commonStyles';

const fadeUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

export const useHeroStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      position: 'relative' as const,
      width: '100%',
      maxWidth: '100%',
      minWidth: 0,
      minHeight: {
        xs: 'calc(100vh - 72px)',
        sm: 'min(100vh - 72px, 720px)',
        md: 'calc(100vh - 72px)',
      },
      display: 'flex',
      alignItems: { xs: 'flex-end', md: 'center' },
      backgroundColor: themeColors.primary,
      pb: { xs: 10, sm: 12, md: 12 },
      pt: { xs: 8, md: 0 },
      overflow: 'hidden',
      '&::before': {
        content: '""',
        position: 'absolute',
        inset: 0,
        zIndex: 1,
        background: {
          xs: 'linear-gradient(180deg, rgba(27, 67, 50, 0.2) 0%, rgba(27, 67, 50, 0.55) 55%, rgba(27, 67, 50, 0.72) 100%)',
          md: 'linear-gradient(90deg, rgba(27, 67, 50, 0.55) 0%, rgba(27, 67, 50, 0.28) 42%, rgba(0, 0, 0, 0.12) 100%)',
        },
      },
    },
    mediaFrame: {
      position: 'absolute' as const,
      inset: 0,
      opacity: 0,
      transition: 'opacity 0.7s ease',
    },
    mediaFrameActive: {
      opacity: 1,
    },
    media: {
      width: '100%',
      height: '100%',
      objectFit: 'cover' as const,
      objectPosition: { xs: 'center top', md: 'center' },
      display: 'block',
    },
    content: {
      position: 'relative' as const,
      zIndex: 2,
      width: '100%',
      maxWidth: { xs: '100%', md: 720 },
      ...commonStyles.paddingY(4),
      px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
      [theme.breakpoints.up('md')]: {
        ...commonStyles.paddingY(8),
      },
    },
    headline: {
      fontFamily: fontFamilies.headline,
      fontWeight: 600,
      fontSize: 'clamp(1.75rem, 5vw, 3.5rem)',
      lineHeight: 1.15,
      color: themeColors.white,
      letterSpacing: 0,
      maxWidth: { xs: '100%', md: 640 },
      marginBottom: { xs: 3, md: 4 },
      animation: `${fadeUp} 0.7s ease-out both`,
    },
    ctaRow: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      flexWrap: 'wrap' as const,
      animation: `${fadeUp} 0.7s ease-out 0.15s both`,
    },
    slideControls: {
      position: 'absolute' as const,
      left: { xs: 20, md: 64 },
      bottom: { xs: 28, md: 40 },
      zIndex: 3,
      display: 'flex',
      alignItems: 'center',
      gap: 1,
    },
    slideDot: {
      width: 10,
      minWidth: 10,
      height: 10,
      p: 0,
      borderRadius: 999,
      border: `1px solid rgba(255, 255, 255, 0.78)`,
      backgroundColor: 'rgba(255, 255, 255, 0.24)',
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.55)',
      },
    },
    slideDotActive: {
      width: 28,
      backgroundColor: themeColors.white,
      borderColor: themeColors.white,
    },
    primaryCta: {
      backgroundColor: themeColors.secondary,
      color: themeColors.white,
      border: `1px solid ${themeColors.secondary}`,
      borderRadius: 999,
      px: { xs: 2.5, md: 3 },
      py: { xs: 1.25, md: 1.5 },
      fontFamily: fontFamilies.label,
      fontWeight: 600,
      fontSize: { xs: '0.75rem', md: '0.875rem' },
      letterSpacing: '0.06em',
      textTransform: 'uppercase' as const,
      '&:hover': {
        backgroundColor: themeColors.secondaryMid,
        borderColor: themeColors.secondaryMid,
      },
    },
    secondaryCta: {
      backgroundColor: 'transparent',
      color: themeColors.white,
      border: `1.5px solid ${themeColors.white}`,
      borderRadius: 999,
      px: { xs: 2.5, md: 3 },
      py: { xs: 1.25, md: 1.5 },
      fontFamily: fontFamilies.label,
      fontWeight: 600,
      fontSize: { xs: '0.75rem', md: '0.875rem' },
      letterSpacing: '0.06em',
      textTransform: 'uppercase' as const,
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        borderColor: themeColors.white,
      },
    },
  };
};

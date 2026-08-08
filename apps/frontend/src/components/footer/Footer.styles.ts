import {
  fontFamilies,
  useCommonStyles,
} from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

const diamondPattern = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
    <path d="M14 1.5 L26.5 14 L14 26.5 L1.5 14 Z" fill="none" stroke="rgba(27, 67, 50, 0.12)" stroke-width="1"/>
  </svg>`
)}")`;

export const useFooterStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    root: {
      width: '100%',
      backgroundColor: themeColors.pageBackground,
      backgroundImage: diamondPattern,
      backgroundSize: '28px 28px',
      backgroundRepeat: 'repeat',
      px: { xs: 2, md: 3 },
      pt: { xs: 2, md: 3 },
      pb: { xs: 3, md: 4 },
    },
    card: {
      width: '100%',
      maxWidth: 1400,
      mx: 'auto',
      backgroundColor: themeColors.primary,
      borderRadius: { xs: 3, md: 4 },
      px: { xs: 3, md: 6 },
      py: { xs: 4, md: 6 },
      boxSizing: 'border-box' as const,
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: {
        xs: '1fr',
        sm: '1fr 1fr',
        md: '1.4fr 0.8fr 0.8fr 1.1fr',
      },
      gap: { xs: 4, md: 5 },
      alignItems: 'start',
    },
    brandColumn: {
      ...commonStyles.flexColumnGap(2),
      maxWidth: 320,
    },
    brandTitle: {
      fontFamily: fontFamilies.headline,
      fontWeight: 600,
      fontSize: '1.5rem',
      lineHeight: 1.2,
      color: themeColors.white,
    },
    brandDescription: {
      fontFamily: fontFamilies.body,
      fontWeight: 400,
      fontSize: '0.9375rem',
      lineHeight: 1.7,
      color: 'rgba(255, 255, 255, 0.72)',
    },
    copyright: {
      fontFamily: fontFamilies.body,
      fontWeight: 400,
      fontSize: '0.75rem',
      lineHeight: 1.5,
      color: 'rgba(255, 255, 255, 0.55)',
      mt: { xs: 1, md: 3 },
    },
    linkColumn: {
      ...commonStyles.flexColumnGap(2),
    },
    columnHeading: {
      fontFamily: fontFamilies.label,
      fontWeight: 500,
      fontSize: '0.75rem',
      letterSpacing: '0.14em',
      textTransform: 'uppercase' as const,
      color: 'rgba(255, 255, 255, 0.55)',
    },
    linkList: {
      ...commonStyles.flexColumnGap(1.5),
    },
    link: {
      all: 'unset',
      cursor: 'pointer',
      fontFamily: fontFamilies.body,
      fontWeight: 400,
      fontSize: '0.9375rem',
      color: 'rgba(255, 255, 255, 0.88)',
      width: 'fit-content',
      transition: 'color 0.2s ease',
      '&:hover': {
        color: themeColors.secondary,
      },
    },
    activeLink: {
      color: themeColors.secondary,
      fontWeight: 500,
    },
    newsletterColumn: {
      ...commonStyles.flexColumnGap(2),
    },
    newsletterLabel: {
      fontFamily: fontFamilies.body,
      fontWeight: 400,
      fontSize: '0.9375rem',
      color: 'rgba(255, 255, 255, 0.72)',
    },
    form: {
      ...commonStyles.flexColumnGap(1.5),
      width: '100%',
      maxWidth: 280,
    },
    emailInput: {
      width: '100%',
      boxSizing: 'border-box' as const,
      backgroundColor: 'rgba(0, 0, 0, 0.22)',
      border: '1px solid rgba(255, 255, 255, 0.12)',
      borderRadius: 8,
      px: 2,
      py: 1.5,
      fontFamily: fontFamilies.body,
      fontSize: '0.9375rem',
      color: themeColors.white,
      outline: 'none',
      '&::placeholder': {
        color: 'rgba(255, 255, 255, 0.45)',
        opacity: 1,
      },
      '&:focus': {
        borderColor: 'rgba(255, 255, 255, 0.28)',
      },
    },
    subscribeButton: {
      width: '100%',
      backgroundColor: themeColors.secondary,
      color: themeColors.white,
      border: `1px solid ${themeColors.secondary}`,
      borderRadius: 8,
      px: 2,
      py: 1.5,
      fontFamily: fontFamilies.label,
      fontWeight: 600,
      fontSize: '0.8125rem',
      letterSpacing: '0.08em',
      textTransform: 'uppercase' as const,
      '&:hover': {
        backgroundColor: themeColors.secondaryMid,
        borderColor: themeColors.secondaryMid,
      },
    },
  };
};

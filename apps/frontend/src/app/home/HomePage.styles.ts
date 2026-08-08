import { themeColors } from '../../theme/palette';

const diamondPattern = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
    <path d="M14 1.5 L26.5 14 L14 26.5 L1.5 14 Z" fill="none" stroke="rgba(27, 67, 50, 0.12)" stroke-width="1"/>
  </svg>`
)}")`;

export const useHomePageStyles = () => {
  return {
    main: {
      position: 'relative' as const,
      width: '100%',
      maxWidth: '100%',
      minWidth: 0,
      backgroundColor: themeColors.pageBackground,
    },
    patternedBand: {
      position: 'relative' as const,
      zIndex: 1,
      width: '100%',
      maxWidth: '100%',
      minWidth: 0,
      marginTop: { xs: -5, sm: -6, md: -8 },
      backgroundColor: themeColors.pageBackground,
      backgroundImage: diamondPattern,
      backgroundSize: { xs: '22px 22px', md: '28px 28px' },
      backgroundRepeat: 'repeat',
    },
  };
};

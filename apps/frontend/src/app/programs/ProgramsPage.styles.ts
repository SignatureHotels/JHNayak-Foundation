import { themeColors } from '../../theme/palette';

const dotPattern = `radial-gradient(${themeColors.neutralLighter} 1px, transparent 1px)`;

export const useProgramsPageStyles = () => {
  return {
    main: {
      position: 'relative' as const,
      width: '100%',
      maxWidth: '100%',
      minWidth: 0,
      backgroundColor: themeColors.pageBackground,
    },
    contentBand: {
      width: '100%',
      backgroundColor: themeColors.pageBackground,
      backgroundImage: dotPattern,
      backgroundSize: '18px 18px',
    },
  };
};

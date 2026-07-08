import { themeColors } from '../../../theme/palette';

export type TechnicalIndicatorColorMode = 'dark' | 'light';

export const getTechnicalIndicatorPalette = (
  mode: TechnicalIndicatorColorMode
) => {
  const isLight = mode === 'light';

  return {
    mode,
    page: isLight ? '#F3F6FA' : themeColors.grey1,
    surface: isLight ? '#FFFFFF' : themeColors.black,
    surfaceAlt: isLight ? '#F8FAFD' : themeColors.grey2,
    text: isLight ? '#17202B' : themeColors.white,
    textMuted: isLight ? '#667085' : themeColors.textSecondary,
    border: isLight ? 'rgba(23, 32, 43, 0.12)' : 'rgba(255, 255, 255, 0.12)',
    subtleBorder: isLight
      ? 'rgba(23, 32, 43, 0.08)'
      : 'rgba(255, 255, 255, 0.08)',
    grid: isLight ? 'rgba(23, 32, 43, 0.09)' : 'rgba(255, 255, 255, 0.11)',
    menu: isLight ? '#FFFFFF' : '#2D2D2D',
    menuHover: isLight ? '#EAF2F9' : '#465161',
    accent: themeColors.lightBlue,
    bullish: '#089981',
    bearish: '#F23645',
    cyan: '#00DDF2',
    green: themeColors.green,
    warning: themeColors.warning,
  };
};

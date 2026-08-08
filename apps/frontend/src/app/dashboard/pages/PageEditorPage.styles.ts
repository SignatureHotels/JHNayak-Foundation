import { themeColors } from '@jhnayak-workspace/frontend/theme/palette';
import { fontFamilies } from '@jhnayak-workspace/frontend/assets/styles/commonStyles';

export const usePageEditorStyles = () => ({
  panel: {
    maxWidth: 640,
  },
  title: {
    fontFamily: fontFamilies.headline,
    fontWeight: 600,
    fontSize: '1.5rem',
    color: themeColors.primary,
    mb: 1,
  },
  body: {
    fontFamily: fontFamilies.body,
    fontSize: '0.9375rem',
    color: themeColors.neutralMid,
    lineHeight: 1.6,
  },
  loading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 240,
  },
});

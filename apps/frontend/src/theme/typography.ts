import { TypographyVariantsOptions } from '@mui/material';
import { fontFamilies } from '../assets/styles/commonStyles';

export const typography: TypographyVariantsOptions = {
  allVariants: {
    fontFamily: fontFamilies.body,
    fontWeight: 400,
    fontSize: '16px',
  },
  h1: {
    fontFamily: fontFamilies.headline,
    fontSize: '28px',
    fontWeight: 600,
  },
  h2: {
    fontFamily: fontFamilies.headline,
    fontSize: '24px',
    fontWeight: 600,
  },
  h3: {
    fontFamily: fontFamilies.headline,
    fontSize: '20px',
    fontWeight: 500,
  },
  h4: {
    fontFamily: fontFamilies.headline,
    fontSize: '20px',
    fontWeight: 600,
  },
  h5: {
    fontFamily: fontFamilies.headline,
    fontSize: '18px',
    fontWeight: 600,
  },
  h6: {
    fontFamily: fontFamilies.headline,
    fontSize: '16px',
    fontWeight: 600,
  },
  body1: {
    fontFamily: fontFamilies.body,
    fontSize: '16px',
    fontWeight: 400,
  },
  body2: {
    fontFamily: fontFamilies.body,
    fontSize: '14px',
    fontWeight: 400,
  },
  button: {
    fontFamily: fontFamilies.label,
    fontSize: '14px',
    fontWeight: 500,
  },
  overline: {
    fontFamily: fontFamilies.label,
  },
  caption: {
    fontFamily: fontFamilies.label,
  },
  subtitle1: {
    fontFamily: fontFamilies.body,
  },
  subtitle2: {
    fontFamily: fontFamilies.label,
  },
};

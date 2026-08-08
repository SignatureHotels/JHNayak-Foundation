import { useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import {
  fontFamilies,
  useCommonStyles,
} from '../../../../assets/styles/commonStyles';

export const useCountingsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    section: {
      position: 'relative' as const,
      zIndex: 2,
      width: '100%',
      boxSizing: 'border-box' as const,
      px: { xs: 1.5, sm: 2, md: 2.5, lg: 3 },
    },
    card: {
      width: '100%',
      boxSizing: 'border-box' as const,
      mx: 'auto',
      backgroundColor: themeColors.pageBackground,
      borderTopLeftRadius: { xs: 20, md: 28 },
      borderTopRightRadius: { xs: 20, md: 28 },
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
      boxShadow: '0 -8px 32px rgba(27, 67, 50, 0.08)',
      py: { xs: 3, sm: 4, md: 5 },
      px: { xs: 1.5, sm: 2, md: 3 },
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: {
        xs: '1fr 1fr',
        sm: '1fr 1fr',
        md: 'repeat(4, 1fr)',
      },
      width: '100%',
      rowGap: { xs: 1, md: 0 },
    },
    item: {
      ...commonStyles.flexColumnGap(0.75),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyCenter,
      textAlign: 'center' as const,
      py: { xs: 1.5, md: 1 },
      px: { xs: 1, md: 2 },
      position: 'relative' as const,
      '&:not(:last-of-type)::after': {
        content: '""',
        position: 'absolute',
        top: '20%',
        right: 0,
        width: '1px',
        height: '60%',
        backgroundColor: themeColors.neutralLighter,
        display: { xs: 'none', md: 'block' },
      },
      [theme.breakpoints.down('md')]: {
        '&:nth-of-type(odd)::after': {
          content: '""',
          position: 'absolute',
          top: '18%',
          right: 0,
          width: '1px',
          height: '64%',
          backgroundColor: themeColors.neutralLighter,
          display: 'block',
        },
      },
    },
    value: {
      fontFamily: fontFamilies.headline,
      fontWeight: 600,
      fontSize: 'clamp(1.5rem, 3.5vw, 2.5rem)',
      lineHeight: 1.1,
      color: themeColors.primary,
    },
    label: {
      fontFamily: fontFamilies.label,
      fontWeight: 500,
      fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.75rem' },
      letterSpacing: '0.1em',
      textTransform: 'uppercase' as const,
      color: themeColors.primaryMid,
    },
  };
};

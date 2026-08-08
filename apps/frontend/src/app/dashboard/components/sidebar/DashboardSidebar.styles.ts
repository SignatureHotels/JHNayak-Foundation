import { useTheme } from '@mui/material';
import { themeColors } from '@jhnayak-workspace/frontend/theme/palette';
import {
  fontFamilies,
  useCommonStyles,
} from '@jhnayak-workspace/frontend/assets/styles/commonStyles';

export const useDashboardSidebarStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      width: { xs: '100%', md: 220 },
      flexShrink: 0,
      borderRight: {
        xs: 'none',
        md: `1px solid ${themeColors.neutralPale}`,
      },
      borderBottom: {
        xs: `1px solid ${themeColors.neutralPale}`,
        md: 'none',
      },
      backgroundColor: themeColors.pageBackground,
      py: 2,
      px: { xs: 1, md: 1.5 },
    },
    heading: {
      fontFamily: fontFamilies.label,
      fontSize: '0.7rem',
      fontWeight: 600,
      letterSpacing: '0.1em',
      textTransform: 'uppercase' as const,
      color: themeColors.neutralMid,
      px: 1.5,
      mb: 1.5,
    },
    nav: {
      ...commonStyles.flexColumnGap(0.5),
      display: 'flex',
      flexDirection: { xs: 'row', md: 'column' } as const,
      flexWrap: { xs: 'wrap', md: 'nowrap' } as const,
      gap: theme.spacing(0.5),
    },
    link: {
      justifyContent: 'flex-start',
      textAlign: 'left' as const,
      px: 1.5,
      py: 1.25,
      borderRadius: 2,
      textTransform: 'none' as const,
      fontFamily: fontFamilies.label,
      fontWeight: 500,
      fontSize: '0.875rem',
      color: themeColors.neutralMid,
      minWidth: 'auto',
      '&:hover': {
        backgroundColor: themeColors.primaryPale,
        color: themeColors.primary,
      },
    },
    linkActive: {
      backgroundColor: themeColors.primaryPale,
      color: themeColors.primary,
      fontWeight: 600,
    },
  };
};

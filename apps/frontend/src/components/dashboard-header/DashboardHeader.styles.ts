import { useTheme } from '@mui/material';
import { themeColors } from '../../theme/palette';
import {
  fontFamilies,
  useCommonStyles,
} from '../../assets/styles/commonStyles';

export const useDashboardHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      backgroundColor: themeColors.pageBackground,
      width: '100%',
      maxWidth: '100%',
      borderBottom: `1px solid ${themeColors.neutralPale}`,
      boxSizing: 'border-box' as const,
    },
    row: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
      minHeight: theme.spacing(9),
    },
    title: {
      fontFamily: fontFamilies.label,
      fontWeight: 600,
      fontSize: { xs: '0.875rem', sm: '0.9375rem' },
      letterSpacing: '0.08em',
      textTransform: 'uppercase' as const,
      color: themeColors.neutral,
      margin: 0,
    },
    actions: {
      ...commonStyles.flexRowGap(0.5),
      ...commonStyles.flexAlignCenter,
    },
    iconButton: {
      color: themeColors.neutralMid,
      '&:hover': {
        backgroundColor: themeColors.neutralPale,
        color: themeColors.primary,
      },
    },
    logoutButton: {
      backgroundColor: 'transparent',
      color: themeColors.primary,
      border: `1px solid ${themeColors.primary}`,
      borderRadius: 8,
      px: 2,
      py: 0.875,
      fontFamily: fontFamilies.label,
      fontWeight: 600,
      fontSize: '0.75rem',
      letterSpacing: '0.06em',
      textTransform: 'uppercase' as const,
      whiteSpace: 'nowrap' as const,
      '&:hover': {
        backgroundColor: themeColors.primaryPale,
        borderColor: themeColors.primaryMid,
      },
    },
  };
};

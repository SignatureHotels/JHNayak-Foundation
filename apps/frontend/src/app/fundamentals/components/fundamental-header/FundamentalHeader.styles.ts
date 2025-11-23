import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useFundamentalHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.backgroundColor(themeColors.grey2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
    },
    leftSection: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      cursor: 'pointer',
      flexShrink: 0,
      '&:hover': {
        opacity: 0.8,
      },
    },
    backIcon: {
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      '& svg': {
        color: themeColors.white,
      },
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.h4.fontSize || '20px',
      fontWeight: theme.typography.h4.fontWeight || 600,
      lineHeight: 1.25,
    },
    rightSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
      marginLeft: 'auto',
    },
    searchFieldWrapper: {
      minWidth: theme.spacing(35), // 280px / 8 = 35
      maxWidth: theme.spacing(43.75), // 350px / 8 = 43.75
    },
  };
};


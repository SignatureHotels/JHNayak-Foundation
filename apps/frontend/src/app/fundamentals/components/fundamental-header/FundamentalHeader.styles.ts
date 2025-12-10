import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useFundamentalHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
      [theme.breakpoints.down('md')]: {
        padding: `${theme.spacing(1)} ${theme.spacing(2)}`,
      },
    },
    headerContent: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      width: '100%',
      [theme.breakpoints.down('md')]: {
        flexDirection: 'column' as const,
        alignItems: 'flex-start',
        gap: theme.spacing(1.5),
      },
    },
    title: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h4"
      lineHeight: 1.25,
      [theme.breakpoints.down('md')]: {
        fontSize: theme.typography.h5.fontSize,
      },
    },
    rightSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignCenter,
      flexShrink: 0,
      marginLeft: 'auto',
      [theme.breakpoints.down('md')]: {
        marginLeft: 0,
        width: '100%',
      },
    },
    searchFieldWrapper: {
      minWidth: theme.spacing(35), // 280px / 8 = 35
      maxWidth: theme.spacing(43.75), // 350px / 8 = 43.75
      [theme.breakpoints.down('md')]: {
        minWidth: '100%',
        maxWidth: '100%',
      },
    },
  };
};

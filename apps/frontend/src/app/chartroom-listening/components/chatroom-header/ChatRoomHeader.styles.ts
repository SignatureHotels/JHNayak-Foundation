import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useSectionHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
      ...commonStyles.mb(0.2),
      ...commonStyles.mt(0.1),
    },
    title: {
      color: themeColors.white,
      // fontSize and fontWeight handled by Typography variant="h4"
      lineHeight: 1.25,
    },
    rightSection: {
      ...commonStyles.flexAlignCenter,
      minWidth: theme.spacing(37.5), // 300px / 8 = 37.5
      maxWidth: theme.spacing(50), // 400px / 8 = 50
      flexShrink: 0,
      justifyContent: 'flex-end',
      [theme.breakpoints.down('md')]: {
        minWidth: 'auto',
        maxWidth: '100%',
        width: '100%',
        marginTop: theme.spacing(1),
      },
    },
  };
};


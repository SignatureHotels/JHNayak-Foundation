import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useFooterStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      ...commonStyles.backgroundColor(themeColors.black),
      height: theme.spacing(10), // 80px
      width: '100%',
      display: 'flex',
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      borderTop: `1px solid ${alpha(themeColors.white, 0.1)}`,
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    content: {
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    poweredByText: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontWeight: theme.typography.body2.fontWeight,
      fontFamily: theme.typography.fontFamily,
    },
    logoContainer: {
      ...commonStyles.flexAlignCenter,
    },
    logo: {
      height: 'auto',
      maxHeight: theme.spacing(5), // 40px
      width: 'auto',
    },
  };
};


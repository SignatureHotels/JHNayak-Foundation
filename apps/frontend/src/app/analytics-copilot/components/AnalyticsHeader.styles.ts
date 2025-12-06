import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../assets/styles/commonStyles';
import { themeColors } from '../../../theme/palette';

export const useHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.borderRadius(1),
      padding: `${theme.spacing(1)} ${theme.spacing(3)}`,
    },
    title: {
      color: themeColors.white,
      // fontSize, fontFamily, and fontWeight handled by Typography variant="h4"
      lineHeight: 1.25,
    },
    rightSection: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      maxWidth: theme.spacing(50),
      justifyContent: 'flex-end',
    },
  };
};


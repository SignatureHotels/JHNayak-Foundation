import { themeColors } from '../../theme/palette';
import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useNavbarStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  
  return {
    root: {
      display: 'block',
      height: theme.spacing(8),
      backgroundColor: themeColors.grey2,
    },
    navbarFlex: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      height: '100%',
    },
    logo: {
      objectFit: 'contain' as const,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
    },
  };
};

import { useTheme } from '@mui/material';
import { themeColors } from '../../theme/palette';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useEarningsPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const accentBlue = 'rgba(79, 195, 247, 0.5)';

  return {
    pageContainer: {
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: '100vh',
      ...commonStyles.paddingY(2),
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(3),
    },
    leftComponent: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      cursor: 'pointer',
      '&:hover': {
        opacity: 0.8,
      },
    },
    titleTypography: {
      position: 'relative',
      ...commonStyles.paddingBottom(0.5),
      '&::after': {
        content: '""',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '2px',
        backgroundColor: accentBlue,
      },
    },
    rightComponent: {
      maxWidth: '400px',
      width: '100%',
    },
  };
};


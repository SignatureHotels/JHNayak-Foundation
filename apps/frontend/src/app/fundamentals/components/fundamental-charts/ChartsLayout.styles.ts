import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useChartsLayoutStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gridTemplateRows: 'repeat(4, 1fr)',
      gap: theme.spacing(2),
      ...commonStyles.mt(2),
    },
    chartCard: {
      width: '100%',
      height: theme.spacing(47.5), // 380px / 8 = 47.5
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      position: 'relative',
    },
    expandButton: {
      position: 'absolute',
      top: theme.spacing(1),
      right: theme.spacing(1),
      padding: theme.spacing(0.5),
      minWidth: 'auto',
      zIndex: 10,
      ...commonStyles.backgroundColor(alpha(themeColors.black, 0.6)),
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.black, 0.8)),
      },
      '& svg': {
        color: themeColors.white,
      },
    },
  };
};


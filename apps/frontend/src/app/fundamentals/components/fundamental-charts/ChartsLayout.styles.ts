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
      gridTemplateRows: 'repeat(5, 1fr)',
      gap: theme.spacing(2),
      ...commonStyles.mt(2),
      [theme.breakpoints.down('lg')]: {
        gridTemplateColumns: 'repeat(2, 1fr)',
        gridTemplateRows: 'auto',
      },
      [theme.breakpoints.down('md')]: {
        gridTemplateColumns: '1fr',
        gridTemplateRows: 'auto',
      },
    },
    chartCard: {
      width: '100%',
      height: theme.spacing(47.5), // 380px / 8 = 47.5
      minHeight: theme.spacing(40), // Minimum height for smaller screens
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      position: 'relative',
      [theme.breakpoints.down('lg')]: {
        height: 'auto',
        minHeight: theme.spacing(35),
      },
      [theme.breakpoints.down('md')]: {
        minHeight: theme.spacing(30),
      },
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


import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useNewsCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignStart,
      width: '100%',
    },
    iconContainer: {
      width: theme.spacing(3.5),
    },
    textContainer: {
      ...commonStyles.flexColumnGap(1),
      width: `calc(100% - ${theme.spacing(3.5)})`,
    },
    sourceText: {
      ...commonStyles.mt(0.5),
    },
  };
};


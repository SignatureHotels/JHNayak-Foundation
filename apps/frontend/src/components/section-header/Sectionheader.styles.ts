import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useSectionHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  
  return {
    root: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      height: theme.spacing(6),
    },
  };
};

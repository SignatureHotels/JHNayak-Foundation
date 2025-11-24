import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useLoadingFallbackComponentsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  
  return {
    container: (minHeight: string | number) => ({
      ...commonStyles.flexRowGap(0),
      justifyContent: 'center',
      ...commonStyles.flexAlignCenter,
      minHeight: minHeight,
      width: '100%',
    }),
  };
};

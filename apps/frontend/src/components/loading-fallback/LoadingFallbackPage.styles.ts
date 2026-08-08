import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useLoadingFallbackPageStyles = () => {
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

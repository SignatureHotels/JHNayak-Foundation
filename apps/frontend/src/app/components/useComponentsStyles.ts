import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useComponentsStyles = () => {
  const commonStyles = useCommonStyles();
  return {
    chipsContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.padding(4),
      ...commonStyles.flexAlignCenter,
    },
  };
};

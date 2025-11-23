import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useFundamentalChartsStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      width: '100%',
      ...commonStyles.flexColumnGap(2),
    },
    filterSectionWrapper: {
      width: '100%',
      ...commonStyles.flexRowGap(0),
      justifyContent: 'center',
    },
  };
};


import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const usePortfolioValueStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    headerContainer: {
      ...commonStyles.mb(2),
    },
  };
};


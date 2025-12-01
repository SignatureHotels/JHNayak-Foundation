import { useCommonStyles } from '../../assets/styles/commonStyles';

export const useCommonGridStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    gridContainer: {
      width: '100%',
    },
  };
};


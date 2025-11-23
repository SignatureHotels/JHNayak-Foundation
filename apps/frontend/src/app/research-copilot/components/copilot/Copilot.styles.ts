import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useCopilotStyles = () => {
  const commonStyles = useCommonStyles();
  return {
    container: {
      ...commonStyles.flexColumnGap(2),
      height: '100%',
    },
  };
};


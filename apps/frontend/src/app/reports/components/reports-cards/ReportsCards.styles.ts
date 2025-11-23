import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useReportsCardsStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(1),
      width: '320px',
      maxWidth: '320px',
      flexShrink: 0,
      overflow: 'hidden',
      boxSizing: 'border-box' as const,
    },
  };
};


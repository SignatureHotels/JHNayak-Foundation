import { useCommonStyles } from '../../../../assets/styles/commonStyles';

export const useCasualityChartStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    chartContainer: {
      width: '100%',
      height: '100%',
      ...commonStyles.flexColumnGap(0),
      boxSizing: 'border-box' as const,
    },
    chartWrapper: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.flexRowGap(0),
      alignItems: 'stretch',
      justifyContent: 'stretch',
      ...commonStyles.paddingY(1),
      ...commonStyles.paddingX(0),
      position: 'relative' as const,
      '& > div': {
        width: '100%',
        height: '100%',
      },
    },
  };
};


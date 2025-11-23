import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useValuationPageStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(themeColors.grey1),
      minHeight: '100vh',
      ...commonStyles.paddingTop(1),
      ...commonStyles.paddingBottom(1),
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.paddingTop(2),
    },
    headerWrapper: {
      width: '100%',
      flexShrink: 0,
    },
    valuationContainer: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      flex: 1,
      minHeight: 0,
    },
    contentRow: {
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignStart,
      width: '100%',
      alignItems: 'stretch',
    },
    leftColumn: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
    },
    rightColumn: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
    },
    projectionCardWrapper: {
      width: '100%',
      ...commonStyles.mt(3),
      ...commonStyles.mb(3),
    },
  };
};


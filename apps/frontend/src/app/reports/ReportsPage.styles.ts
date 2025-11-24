import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useReportsPageStyles = () => {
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
    reportsContainer: {
      width: '100%',
      flex: 1,
      minHeight: 0,
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignStart,
    },
    leftColumn: {
      flexShrink: 0,
      minWidth: 0,
    },
    rightColumn: {
      flex: 1,
      minWidth: 0,
      ...commonStyles.flexColumnGap(0),
    },
  };
};


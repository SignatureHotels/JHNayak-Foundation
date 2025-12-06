import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useChartRoomListeningStyles = () => {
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
    mainContent: {
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignStart,
      flex: 1,
      minHeight: 0,
      ...commonStyles.paddingTop(2),
    },
    rightContent: {
      ...commonStyles.flexColumnGap(3),
      flex: 1,
      minWidth: 0,
      minHeight: 0,
    },
    bottomRightContent: {
      ...commonStyles.flexColumnGap(3),
      ...commonStyles.flexAlignStart,
    },
    topRow: {
      ...commonStyles.flexRowGap(3),
      ...commonStyles.flexAlignStart,
      width: '100%',
      justifyContent: 'space-between',
    },
    leftColumn: {
      ...commonStyles.flexColumnGap(3),
      flex: 1,
      minWidth: 0,
    },
    rightColumn: {
      ...commonStyles.flexColumnGap(3),
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
    },
  };
};


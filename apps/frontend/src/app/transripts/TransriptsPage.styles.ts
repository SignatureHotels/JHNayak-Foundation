import { useTheme } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useTransriptsPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    pageContainer: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(themeColors.grey1),
      // minHeight: 'calc(100vh - 64px - 64px - 50px)',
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
      // flex: 1,
      minHeight: 0,
      height: '650px',
    },
  };
};

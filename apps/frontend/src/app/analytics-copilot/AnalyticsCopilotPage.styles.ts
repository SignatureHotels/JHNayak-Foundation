import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useAnalyticsCopilotPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const gap = theme.spacing(2);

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
    container: {
      ...commonStyles.mt(2),
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      
    },
    content: {
      ...commonStyles.flexRowGap(2),
      width: '100%',
      flex: 1,
      alignItems: 'stretch',
      
    },
    leftContainer: {
      width: `calc((100% - ${gap}) / 2)`,
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.padding(2),
      boxSizing: 'border-box' as const,
    },
    rightContainer: {
      width: `calc((100% - ${gap}) / 2)`,
      backgroundColor: themeColors.black,
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.padding(2),
      boxSizing: 'border-box' as const,
    },
    componentWrapper: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minHeight: 0,
    },
  };
};


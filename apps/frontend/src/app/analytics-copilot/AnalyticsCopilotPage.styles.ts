import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useAnalyticsCopilotPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  // const gap = theme.spacing(2);

  return {
    pageContainer: {
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.backgroundColor(themeColors.grey1),
      height: 'calc(100vh - 64px)',
      minHeight: 600,
      ...commonStyles.paddingTop(0),
      ...commonStyles.paddingBottom(0),
      [theme.breakpoints.down('md')]: {
        height: 'auto',
        minHeight: '100vh',
      },
    },
    contentContainer: {
      ...commonStyles.flexColumnGap(0),
      width: '100%',
      flex: 1,
      minHeight: 0,
      height: '100%',
      ...commonStyles.paddingTop(0), // Removed top padding as header already provides space
      [theme.breakpoints.down('md')]: {
        height: 'auto',
        ...commonStyles.paddingTop(2),
      },
    },
    container: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      minHeight: 0,
      height: '100%',
      [theme.breakpoints.down('md')]: {
        height: 'auto',
      },
    },
    content: {
      display: 'flex',
      flexDirection: 'row',
      gap: theme.spacing(2),
      width: '100%',
      flex: 1,
      alignItems: 'stretch',
      minHeight: 0,
      [theme.breakpoints.down('md')]: {
        flexDirection: 'column',
        height: 'auto',
        minHeight: 'unset',
        overflow: 'visible',
      },
    },
    leftContainer: {
      flex: 1,
      minWidth: 0,
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.padding(2),
      boxSizing: 'border-box' as const,
      height: '100%',
      overflow: 'hidden',
      [theme.breakpoints.down('md')]: {
        height: '600px',
        flex: 'none',
        width: '100%',
      },
    },
    rightContainer: {
      flex: 1,
      minWidth: 0,
      backgroundColor: themeColors.black,
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      ...commonStyles.padding(2),
      boxSizing: 'border-box' as const,
      height: '100%',
      overflow: 'hidden',
      [theme.breakpoints.down('md')]: {
        height: '800px',
        flex: 'none',
        width: '100%',
      },
    },
    componentWrapper: {
      ...commonStyles.flexColumnGap(0),
      flex: 1,
      height: '100%',
      minHeight: 0,
      overflow: 'hidden',
    },
  };
};


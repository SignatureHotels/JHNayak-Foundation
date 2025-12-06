import { useTheme, alpha } from '@mui/material';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';

export const useResearchCopilotPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();
  const gap = theme.spacing(2); // 16px

  return {
    container: {
      ...commonStyles.mt(2),
      ...commonStyles.flexColumnGap(0),
      flex: 1,
    },
    content: {
      ...commonStyles.flexRowGap(2),
      width: '100%',
      flex: 1,
      display: 'flex',
      alignItems: 'stretch',
    },
    leftContainer: {
      width: `calc((100% - ${gap}) / 2)`,
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100%',
      ...commonStyles.padding(2),
      boxSizing: 'border-box' as const,
    },
    rightContainer: {
      width: `calc((100% - ${gap}) / 2)`,
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100%',
      ...commonStyles.padding(2),
      boxSizing: 'border-box' as const,
    },
  };
};


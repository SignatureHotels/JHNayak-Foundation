import { alpha } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useSectionContainerStyles = () => {
  const commonStyles = useCommonStyles();
  return {
    root: {
      ...commonStyles.flexRowGap(2),
      width: '100%',
      flex: 1,
      display: 'flex',
      alignItems: 'stretch',
    },
    leftContainer: {
      flex: 1,
      ...commonStyles.backgroundColor(themeColors.grey1),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      minHeight: '100%',
      ...commonStyles.padding(2),
      boxSizing: 'border-box' as const,
    },
    rightContainer: {
      flex: 1,
      ...commonStyles.backgroundColor(themeColors.white),
      ...commonStyles.borderRadius(2),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(0),
      minHeight: '100%',
      ...commonStyles.padding(2),
      boxSizing: 'border-box' as const,
    },
  };
};


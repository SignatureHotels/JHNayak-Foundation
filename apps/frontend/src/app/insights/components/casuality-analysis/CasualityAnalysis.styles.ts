import { useTheme } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useCasualityAnalysisStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    mainContainer: {
      ...commonStyles.flexColumnGap(2),
      width: '100%',
      height: '418px',
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.mt(2),
    },
    contentWrapper: {
      ...commonStyles.flexRowGap(2),
      flex: 1,
      minHeight: 0,
    },
    leftSection: {
      flex: 3,
      ...commonStyles.backgroundColor(themeColors.black),
      minHeight: 0,
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
      ...commonStyles.flexColumnGap(0),
      
    },
    rightSection: {
      ...commonStyles.flexColumnGap(2),
      flex: 1,
      minHeight: 0,
      minWidth: theme.spacing(35),
      maxWidth: theme.spacing(43.75),
    },
  };
};


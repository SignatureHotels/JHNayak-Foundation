import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useEarningsForecastStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardLayout: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    container: {
      ...commonStyles.flexColumnGap(1),
    },
    titleText: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight as number,
    },
    dateText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight as number,
    },
    separator: {
      width: '100%',
      height: '1px',
      ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
      ...commonStyles.my(1),
    },
    estimatesContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.mt(1),
    },
    estimateButton: {
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN),
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      border: 'none',
      flex: 1,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    estimateValue: {
      color: themeColors.black,
      fontSize: theme.typography.body2.fontSize as string,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight as number,
    },
  };
};


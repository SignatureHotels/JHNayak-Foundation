import { useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS } from '../../utils/constants';

export const useVolatilityBenchmarkStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardContainer: {
      ...commonStyles.backgroundColor(themeColors.black),
      flex: 1,
      minHeight: 0,
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${COMPONENT_COLORS.BORDER_DEFAULT}`,
    },
    description: {
      color: alpha(themeColors.white, 0.7),
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
      fontFamily: theme.typography.fontFamily,
      ...commonStyles.mb(2),
      ...commonStyles.mt(2),
      lineHeight: 1.5,
    },
    barsContainer: {
      ...commonStyles.flexColumnGap(2),
      ...commonStyles.mb(2),
      ...commonStyles.mt(3),
    },
  };
};


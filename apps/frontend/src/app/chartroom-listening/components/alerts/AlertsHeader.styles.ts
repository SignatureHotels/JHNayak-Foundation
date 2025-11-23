import { useTheme, alpha } from '@mui/material';
import { COMPONENT_COLORS } from '../../utils/constants';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';

export const useAlertsHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(1.5, 2),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    headerLeft: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    alertIconContainer: {
      ...commonStyles.flexAlignCenter,
      width: theme.spacing(2.5),
      height: theme.spacing(2.5),
    },
    headerTitle: {
      color: themeColors.white,
      fontSize: (theme.typography.body2.fontSize || '14px') as string,
      fontWeight: (theme.typography.h6.fontWeight || 600) as number,
      lineHeight: 1.5,
    },
    headerRight: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    alertsCount: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: (theme.typography.body2.fontSize || '12px') as string,
      fontWeight: (theme.typography.body2.fontWeight || 400) as number,
    },
    separator: {
      width: '1px',
      height: theme.spacing(1.5),
      backgroundColor: alpha(themeColors.white, 0.1),
    },
  };
};


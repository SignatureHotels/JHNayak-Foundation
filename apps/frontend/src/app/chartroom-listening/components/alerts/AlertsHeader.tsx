import { Box, Typography, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import {
  COMPONENT_ICONS,
  COMPONENT_LABELS,
  COMPONENT_COLORS,
} from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

interface AlertsHeaderProps {
  totalAlerts: number;
}

const useAlertsHeaderStyles = () => {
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
      fontSize: theme.typography.body2.fontSize || '14px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      lineHeight: 1.5,
    },
    headerRight: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    alertsCount: {
      color: COMPONENT_COLORS.TEXT_WHITE_70,
      fontSize: theme.typography.body2.fontSize || '12px',
      fontWeight: theme.typography.body2.fontWeight || 400,
    },
    separator: {
      width: '1px',
      height: theme.spacing(1.5),
      backgroundColor: alpha(themeColors.white, 0.1),
    },
  };
};

const AlertsHeader = ({ totalAlerts }: AlertsHeaderProps) => {
  const styles = useAlertsHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Box sx={styles.headerLeft}>
        <Box sx={styles.alertIconContainer}>
          <Icon
            path={COMPONENT_ICONS.ALERT}
            size={0.9}
            color={themeColors.white}
          />
        </Box>
        <Typography sx={styles.headerTitle}>
          {COMPONENT_LABELS.ALERT}
        </Typography>
      </Box>
      <Box sx={styles.headerRight}>
        <Typography sx={styles.alertsCount}>
          {totalAlerts} {COMPONENT_LABELS.ALERTS}
        </Typography>
        <Box sx={styles.separator} />
      </Box>
    </Box>
  );
};

export default AlertsHeader;

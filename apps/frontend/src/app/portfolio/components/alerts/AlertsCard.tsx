import { mdiCircleSmall } from '@mdi/js';
import Icon from '@mdi/react';
import { Box, Stack, Typography, useTheme } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { AlertData } from '../../utils/types';
import { formatShortDate } from '../../../../utils';

const useAlertsCardStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    root: {
      width: '100%',
    },
    headerStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.flexJustifyBetween,
    },
    titleStack: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mt(1),
    },
    iconContainer: {
      width: theme.spacing(3.125), // 25px = 3.125 * 8px
    },
    iconColor: themeColors.red,
  };
};

interface AlertsCardProps {
  alert: AlertData;
}

const AlertsCard = ({ alert }: AlertsCardProps) => {
  const styles = useAlertsCardStyles();

  return (
    <Box sx={styles.root}>
      <Stack direction="row" sx={styles.headerStack}>
        <Typography variant="body2" color="textSecondary">
          {alert.source}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {formatShortDate(alert.date)}
        </Typography>
      </Stack>
      <Stack direction="row" sx={styles.titleStack}>
        <Box sx={styles.iconContainer}>
          <Icon path={mdiCircleSmall} color={styles.iconColor} size={1} />
        </Box>
        <Typography variant="body1" color="whiteText">
          {alert.title}
        </Typography>
      </Stack>
    </Box>
  );
};

export default AlertsCard;

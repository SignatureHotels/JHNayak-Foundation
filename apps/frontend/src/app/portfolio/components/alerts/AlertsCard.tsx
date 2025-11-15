import { mdiCircleSmall } from '@mdi/js';
import Icon from '@mdi/react';
import { Box, Stack, Typography } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { AlertData } from '../../utils/types';

const AlertsCard = ({ alert }: { alert: AlertData }) => {
  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={1}
      >
        <Typography variant="body2" color="textSecondary">
          {alert.source}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {alert.date.toLocaleDateString()}
        </Typography>
      </Stack>
      <Stack direction="row" alignItems="center" gap={1} marginTop={1}>
        <Box width={25}>
          <Icon path={mdiCircleSmall} color={themeColors.red} size={1} />
        </Box>
        <Typography variant="body1" color="whiteText">
          {alert.title}
        </Typography>
      </Stack>
    </Box>
  );
};

export default AlertsCard;

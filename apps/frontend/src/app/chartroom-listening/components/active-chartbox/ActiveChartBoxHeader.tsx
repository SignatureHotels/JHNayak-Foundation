import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS, COMPONENT_LABELS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useActiveChartBoxHeaderStyles } from './ActiveChartBox.styles';

interface ActiveChartBoxHeaderProps {
  totalComments: number;
}

const ActiveChartBoxHeader = ({ totalComments }: ActiveChartBoxHeaderProps) => {
  const styles = useActiveChartBoxHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Box sx={styles.headerLeft}>
        <Icon path={COMPONENT_ICONS.CHAT} size={1} color={themeColors.white} />
        <Typography variant="body2" sx={styles.headerTitle}>
          {COMPONENT_LABELS.ACTIVE_CHATBOX}
        </Typography>
      </Box>
      <Box sx={styles.headerRight}>
        <Typography variant="body2" sx={styles.commentsCount}>
          {totalComments} {COMPONENT_LABELS.COMMENTS}
        </Typography>
        <Box sx={styles.separator} />
      </Box>
    </Box>
  );
};

export default ActiveChartBoxHeader;

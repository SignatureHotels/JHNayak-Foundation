import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { useAIChartBotHeaderStyles } from './AIChartBotHeader.styles';

const AIChartBotHeader = () => {
  const styles = useAIChartBotHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Typography sx={styles.headerTitle}>
        {COMPONENT_LABELS.CHAT_WITH_ARGUS_AI}
      </Typography>
    </Box>
  );
};

export default AIChartBotHeader;


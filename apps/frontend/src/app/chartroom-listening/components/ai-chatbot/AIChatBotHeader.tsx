import { Box, Typography } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { useAIChartBotHeaderStyles } from './AIChatBot.styles';

const AIChartBotHeader = () => {
  const styles = useAIChartBotHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Typography variant="h6" sx={styles.headerTitle}>
        {COMPONENT_LABELS.CHAT_WITH_ARGUS_AI}
      </Typography>
    </Box>
  );
};

export default AIChartBotHeader;

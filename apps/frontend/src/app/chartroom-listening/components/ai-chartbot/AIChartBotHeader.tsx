import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material';
import { ComponentLabels, ComponentColors } from '../../utils/constants';

const useAIChartBotHeaderStyles = () => {
  const theme = useTheme();

  return {
    header: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing(2, 3),
      borderBottom: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
    },
    headerTitle: {
      color: ComponentColors.TEXT_WHITE,
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.5,
    },
  };
};

const AIChartBotHeader = () => {
  const styles = useAIChartBotHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Typography sx={styles.headerTitle}>
        {ComponentLabels.CHAT_WITH_ARGUS_AI}
      </Typography>
    </Box>
  );
};

export default AIChartBotHeader;


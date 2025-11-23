import { Box, Typography, useTheme, alpha } from '@mui/material';
import { COMPONENT_LABELS, COMPONENT_COLORS } from '../../utils/constants';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const useAIChartBotHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    header: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      padding: theme.spacing(2, 3),
      borderBottom: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    headerTitle: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize || '16px',
      fontWeight: theme.typography.h6.fontWeight || 600,
      lineHeight: 1.5,
    },
  };
};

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


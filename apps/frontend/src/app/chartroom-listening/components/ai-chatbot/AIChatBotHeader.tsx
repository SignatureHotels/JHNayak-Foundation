import { Box, Typography, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_LABELS, COMPONENT_ICONS } from '../../utils/constants';
import { useAIChartBotHeaderStyles } from './AIChatBot.styles';
import { themeColors } from '../../../../theme/palette';

interface AIChartBotHeaderProps {
  onFullscreenClick?: () => void;
}

const AIChartBotHeader = ({ onFullscreenClick }: AIChartBotHeaderProps) => {
  const styles = useAIChartBotHeaderStyles();

  return (
    <Box sx={styles.header}>
      <Typography variant="h6" sx={styles.headerTitle}>
        {COMPONENT_LABELS.CHAT_WITH_ARGUS_AI}
      </Typography>
      {onFullscreenClick && (
        <IconButton
          onClick={onFullscreenClick}
          sx={styles.fullscreenButton}
          size="small"
        >
          <Icon path={COMPONENT_ICONS.FULLSCREEN} size={0.8} color={themeColors.white} />
        </IconButton>
      )}
    </Box>
  );
};

export default AIChartBotHeader;

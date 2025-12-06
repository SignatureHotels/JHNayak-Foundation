import { Box, Typography, IconButton } from '@mui/material';
import { COMPONENT_LABELS, COMPONENT_ICONS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { aiSummaryText } from '../../mock-data/ai-summary';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { useAISummaryStyles } from './AISummary.styles';

interface AISummaryProps {
  stockId: number;
}

const AISummary = ({ stockId }: AISummaryProps) => {
  const styles = useAISummaryStyles();

  // TODO: Replace mock data with API call using stockId
  // const { data: summary } = useStockAISummary(stockId);

  const handleCopy = () => {
    navigator.clipboard.writeText(aiSummaryText);
    // You can add a toast notification here if needed
  };

  return (
    <CardLayout variant="black" sx={styles.container}>
      <Box sx={styles.header}>
        <Typography variant="h6" sx={styles.title}>
          {COMPONENT_LABELS.AI_SUMMARY}
        </Typography>
        <IconButton onClick={handleCopy} sx={styles.copyButton} size="small">
          <Icon
            path={COMPONENT_ICONS.COPY}
            size={1}
            color={themeColors.white}
          />
        </IconButton>
      </Box>
      <Typography variant="body2" sx={styles.content}>
        {aiSummaryText}
      </Typography>
    </CardLayout>
  );
};

export default AISummary;

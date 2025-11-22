import { ICellRendererParams } from 'ag-grid-community';
import { Typography, useTheme } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { StockData } from '../../utils/types';

interface SentimentCellRendererProps extends ICellRendererParams<StockData> {
  value: number;
}

const useSentimentCellRendererStyles = (isPositive: boolean) => {
  const theme = useTheme();
  return {
    sentimentBadge: {
      backgroundColor: isPositive ? themeColors.green : themeColors.lightBlue,
      color: themeColors.black,
      padding: theme.spacing(0.5, 1),
      borderRadius: theme.spacing(0.5),
      display: 'inline-block',
      fontWeight: theme.typography.button.fontWeight,
    },
  };
};

const SentimentCellRenderer = ({ value }: SentimentCellRendererProps) => {
  const sentimentValue = value || 0;
  const isPositive = sentimentValue >= 0;
  const displayValue = isPositive
    ? `+${sentimentValue.toFixed(1)}`
    : sentimentValue.toFixed(1);
  const styles = useSentimentCellRendererStyles(isPositive);

  return (
    <Typography variant="body2" sx={styles.sentimentBadge}>
      {displayValue}
    </Typography>
  );
};

export default SentimentCellRenderer;

import { ICellRendererParams } from 'ag-grid-community';
import { themeColors } from '../../../../theme/palette';
import { StockData } from '../../utils/types';

interface SentimentCellRendererProps extends ICellRendererParams<StockData> {
  value: number;
}

const SentimentCellRenderer = ({ value }: SentimentCellRendererProps) => {
  const sentimentValue = value || 0;
  const isPositive = sentimentValue >= 0;
  const displayValue = isPositive
    ? `+${sentimentValue.toFixed(1)}`
    : sentimentValue.toFixed(1);

  return (
    <span
      style={{
        backgroundColor: isPositive
          ? themeColors.green
          : themeColors.lightBlue,
        color: themeColors.black,
        padding: '4px 8px',
        borderRadius: '4px',
        fontSize: '14px',
        fontWeight: 500,
        display: 'inline-block',
      }}
    >
      {displayValue}
    </span>
  );
};

export default SentimentCellRenderer;


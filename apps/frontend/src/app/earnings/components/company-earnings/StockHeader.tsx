import { Box, Typography, IconButton } from '@mui/material';
import Icon from '@mdi/react';
import { COMPONENT_ICONS } from '../../utils/constants';
import { StockCard } from '../../mock-data/StockData';
import {
  formatCurrency,
  formatPercentageChange,
  formatAmount,
} from '../../../../utils';
import { useStockHeaderStyles } from './CompanyEarnings.styles';

interface StockHeaderProps {
  stock: StockCard;
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  onClose: () => void;
}

const StockHeader = ({
  stock,
  currentPrice,
  priceChange,
  priceChangePercent,
  onClose,
}: StockHeaderProps) => {
  const styles = useStockHeaderStyles();

  const priceChangeFormatted =
    priceChange >= 0
      ? `+${formatAmount(priceChange, 2)}`
      : formatAmount(priceChange, 2);
  const priceChangePercentFormatted = formatPercentageChange(
    priceChangePercent,
    2
  );

  return (
    <Box sx={styles.headerContainer}>
      <Box sx={styles.leftSection}>
        <Box sx={styles.getTickerSquare(stock.color)}>
          {stock.ticker.substring(0, 2).toUpperCase()}
        </Box>
        <Box sx={styles.infoContainer}>
          <Typography variant="h6" sx={styles.tickerText}>
            {stock.ticker}
          </Typography>
          <Typography variant="body2" sx={styles.companyNameText}>
            {stock.companyName}
          </Typography>
          <Box sx={styles.priceContainer}>
            <Typography variant="body1" sx={styles.priceText}>
              {formatCurrency(currentPrice, 2)}
            </Typography>
            <Typography
              variant="body2"
              sx={styles.getPriceChangeText(priceChange >= 0)}
            >
              {priceChangeFormatted} | {priceChangePercentFormatted}
            </Typography>
          </Box>
        </Box>
      </Box>
      <IconButton onClick={onClose} size="small" sx={styles.closeButton}>
        <Icon path={COMPONENT_ICONS.CLOSE} size={1} />
      </IconButton>
    </Box>
  );
};

export default StockHeader;

import { Box, Typography, IconButton, useTheme } from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { ComponentIcons, ComponentColors } from '../../utils/constants';
import { StockCard } from '../../../mock-data/StockData';

interface StockHeaderProps {
  stock: StockCard;
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  onClose: () => void;
}

const useStockHeaderStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    tickerSquare: {
      width: theme.spacing(6),
      height: theme.spacing(6),
      borderRadius: theme.spacing(0.75),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 700,
      fontSize: '16px',
      color: '#FFFFFF',
      flexShrink: 0,
    },
  };
};

const StockHeader = ({
  stock,
  currentPrice,
  priceChange,
  priceChangePercent,
  onClose,
}: StockHeaderProps) => {
  const styles = useStockHeaderStyles();
  const commonStyles = useCommonStyles();

  const priceChangeFormatted =
    priceChange >= 0 ? `+${priceChange.toFixed(2)}` : priceChange.toFixed(2);
  const priceChangePercentFormatted =
    priceChangePercent >= 0
      ? `+${priceChangePercent.toFixed(2)}%`
      : `${priceChangePercent.toFixed(2)}%`;

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        ...commonStyles.flexAlignStart,
        ...commonStyles.mb(1),
      }}
    >
      <Box
        sx={{ ...commonStyles.flexRowGap(2), ...commonStyles.flexAlignStart }}
      >
        <Box sx={{ ...styles.tickerSquare, backgroundColor: stock.color }}>
          {stock.ticker.substring(0, 2).toUpperCase()}
        </Box>
        <Box sx={{ ...commonStyles.flexColumnGap(0.5) }}>
          <Typography
            variant="h6"
            color="whiteText"
            sx={{
              color: themeColors.lightBlue,
              fontSize: '18px',
              fontWeight: 600,
            }}
          >
            {stock.ticker}
          </Typography>
          <Typography
            variant="body2"
            color="textSecondary"
            sx={{
              color: 'rgba(255, 255, 255, 0.7)',
              fontSize: '14px',
              fontWeight: 400,
            }}
          >
            {stock.companyName}
          </Typography>
          <Box
            sx={{
              ...commonStyles.flexRowGap(1),
              ...commonStyles.flexAlignCenter,
              ...commonStyles.mt(0.5),
            }}
          >
            <Typography
              variant="body1"
              color="whiteText"
              sx={{
                color: themeColors.white,
                fontSize: '16px',
                fontWeight: 500,
              }}
            >
              ${currentPrice.toFixed(2)}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontSize: '14px',
                fontWeight: 400,
                color:
                  priceChange >= 0
                    ? ComponentColors.PRICE_POSITIVE
                    : ComponentColors.PRICE_NEGATIVE,
              }}
            >
              {priceChangeFormatted} | {priceChangePercentFormatted}
            </Typography>
          </Box>
        </Box>
      </Box>
      <IconButton
        onClick={onClose}
        size="small"
        sx={{
          color: themeColors.white,
          ...commonStyles.padding(0.5),
          '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
        }}
      >
        <Icon path={ComponentIcons.CLOSE} size={1} />
      </IconButton>
    </Box>
  );
};

export default StockHeader;


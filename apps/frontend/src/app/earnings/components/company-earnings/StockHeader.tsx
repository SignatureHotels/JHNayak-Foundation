import { Box, Typography, IconButton, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_ICONS, COMPONENT_COLORS } from '../../utils/constants';
import { StockCard } from '../../../mock-data/StockData';
import { formatCurrency, formatPercentageChange, formatAmount } from '../../../../utils';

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
    headerContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexJustifyBetween,
      ...commonStyles.flexAlignStart,
      ...commonStyles.mb(1),
    },
    leftSection: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.flexAlignStart,
    },
    tickerSquare: (backgroundColor: string) => ({
      width: theme.spacing(6),
      height: theme.spacing(6),
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
      fontWeight: theme.typography.h6.fontWeight || 700,
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      color: themeColors.white,
      backgroundColor,
      flexShrink: 0,
    }),
    infoContainer: {
      ...commonStyles.flexColumnGap(0.5),
    },
    tickerText: {
      color: themeColors.lightBlue,
      fontSize: theme.typography.h5.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h5.fontWeight,
    },
    companyNameText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    priceContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mt(0.5),
    },
    priceText: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight,
    },
    priceChangeText: (isPositive: boolean) => ({
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      color: isPositive
        ? COMPONENT_COLORS.PRICE_POSITIVE
        : COMPONENT_COLORS.PRICE_NEGATIVE,
    }),
    closeButton: {
      color: themeColors.white,
      ...commonStyles.padding(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
      },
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

  const priceChangeFormatted =
    priceChange >= 0 ? `+${formatAmount(priceChange, 2)}` : formatAmount(priceChange, 2);
  const priceChangePercentFormatted = formatPercentageChange(priceChangePercent, 2);

  return (
    <Box sx={styles.headerContainer}>
      <Box sx={styles.leftSection}>
        <Box sx={styles.tickerSquare(stock.color)}>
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
              sx={styles.priceChangeText(priceChange >= 0)}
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


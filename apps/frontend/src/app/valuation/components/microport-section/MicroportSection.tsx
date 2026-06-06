import { Box, Typography, Button } from '@mui/material';
import { PortfolioStocksDetails, StocksDetails } from '@ef-workspace/shared-utility';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { COMPONENT_LABELS } from '../../utils/constants';
import { useMicroportSectionStyles } from './MicroportSection.styles';
import { themeColors } from '../../../../theme/palette';
import {
  formatCurrency,
  getPercentDisplayDecimals,
  getPriceDisplayDecimals,
  getCurrencySymbol,
  resolveStockPriceDisplay,
} from '../../../../utils';

interface MicroportSectionProps {
  activeMode: 'earnings' | 'cash_flow';
  onModeChange: (mode: 'earnings' | 'cash_flow') => void;
  stockDetails: PortfolioStocksDetails | StocksDetails | null;
  currencyCode?: string;
  livePrice?: number;
  livePercent?: number;
}

const MicroportSection = ({
  activeMode,
  onModeChange,
  stockDetails,
  currencyCode,
  livePrice,
  livePercent,
}: MicroportSectionProps) => {
  const styles = useMicroportSectionStyles();

  // Prioritize live data from props, fallback to db details
  const { displayPrice, displayChangePct: displayPercent } =
    resolveStockPriceDisplay({
      price: stockDetails?.last_price_local_curr,
      yfinanceClosingPrice: stockDetails?.yfinance_closing_price,
      dayPriceChangePct: stockDetails?.day_price_change_pct,
      yfinanceChangePct: stockDetails?.yfinance_close_price_change_pct,
      livePrice,
      liveChangePct: livePercent,
      hasLiveIntraday: livePrice !== undefined || livePercent !== undefined,
    });
  const priceDecimals = getPriceDisplayDecimals(displayPrice);
  const percentDecimals = getPercentDisplayDecimals(displayPrice);

  const getChangeColor = (val: number) => {
    if (val > 0) return themeColors.green;
    if (val < 0) return themeColors.red;
    return themeColors.white; // Neutral state
  };

  const leftComponent = (
    <Box sx={styles.leftSection}>
      {/* <Box sx={styles.iconContainer}>
        <Box sx={styles.iconCircle}>
          <Box sx={styles.iconDiamond} />
        </Box>
      </Box> */}
      <Box sx={styles.companyInfo}>
        <Typography variant="h2" sx={styles.companyName}>
          {stockDetails?.company_name || COMPONENT_LABELS.MICROPORT}
        </Typography>
        <Box sx={styles.stockPerformance}>
          <Typography
            variant="caption"
            sx={{
              ...styles.stockValue,
              color: themeColors.white
            }}
          >
            {displayPrice ? formatCurrency(displayPrice, priceDecimals, currencyCode).replace(getCurrencySymbol(currencyCode), '') : '0'}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              ...styles.stockPercentage,
              color: getChangeColor(displayPercent)
            }}
          >
            {displayPercent !== undefined && displayPercent !== null
              ? `${displayPercent > 0 ? '+' : ''}${Number(displayPercent).toFixed(percentDecimals)}%`
              : '0.00%'}
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  const rightComponent = (
    <Box sx={styles.rightSection}>
      <Button
        sx={{
          ...styles.earningsButton,
          backgroundColor: activeMode === 'earnings' ? 'rgba(9, 224, 205, 0.1)' : 'transparent',
          borderColor: activeMode === 'earnings' ? themeColors.green : 'rgba(255, 255, 255, 0.2)',
          color: activeMode === 'earnings' ? themeColors.green : themeColors.white,
        }}
        onClick={() => onModeChange('earnings')}
      >
        {COMPONENT_LABELS.EARNINGS}
      </Button>
      <Button
        sx={{
          ...styles.cashFlowButton,
          backgroundColor: activeMode === 'cash_flow' ? 'rgba(9, 224, 205, 0.1)' : 'transparent',
          borderColor: activeMode === 'cash_flow' ? themeColors.green : 'rgba(255, 255, 255, 0.2)',
          color: activeMode === 'cash_flow' ? themeColors.green : themeColors.white,
        }}
        onClick={() => onModeChange('cash_flow')}
      >
        {COMPONENT_LABELS.CASH_FLOW}
      </Button>
    </Box>
  );

  return (
    <CardLayout variant="grey" marginBottom={3} sx={styles.container}>
      <SectionHeader
        leftComponent={leftComponent}
        rightComponent={rightComponent}
      />
    </CardLayout>
  );
};

export default MicroportSection;

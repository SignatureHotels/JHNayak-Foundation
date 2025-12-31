import { Box, Typography, Button } from '@mui/material';
import { PortfolioStocksDetails } from '@ef-workspace/shared-utility';
import CardLayout from '../../../../components/card-layout/CardLayout';
import SectionHeader from '../../../../components/section-header/SectionHeader';
import { COMPONENT_LABELS } from '../../utils/constants';
import { useMicroportSectionStyles } from './MicroportSection.styles';
import { themeColors } from '../../../../theme/palette';
import { formatCurrency, getCurrencySymbol } from '../../../../utils';

interface MicroportSectionProps {
  activeMode: 'earnings' | 'cash_flow';
  onModeChange: (mode: 'earnings' | 'cash_flow') => void;
  stockDetails: PortfolioStocksDetails | null;
  currencyCode?: string;
}

const MicroportSection = ({
  activeMode,
  onModeChange,
  stockDetails,
  currencyCode,
}: MicroportSectionProps) => {
  const styles = useMicroportSectionStyles();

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
            {stockDetails?.last_price_local_curr ? formatCurrency(stockDetails.last_price_local_curr, 2, currencyCode).replace(getCurrencySymbol(currencyCode), '') : '0'}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              ...styles.stockPercentage,
              color: (stockDetails?.day_price_change_pct ?? 0) < 0 ? themeColors.red : themeColors.green
            }}
          >
            {stockDetails?.day_price_change_pct !== undefined && stockDetails?.day_price_change_pct !== null
              ? `${stockDetails.day_price_change_pct > 0 ? '+' : ''}${Number(stockDetails.day_price_change_pct).toFixed(2)}%`
              : '+0%'}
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

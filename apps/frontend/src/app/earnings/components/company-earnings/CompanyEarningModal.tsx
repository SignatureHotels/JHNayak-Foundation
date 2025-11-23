import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Button,
  Chip,
} from '@mui/material';
import { CompanyEarningsInfo } from './companyearningsdata';
import { COMPONENT_LABELS } from '../../utils/constants';
import StockHeader from './StockHeader';
import EarningsForecast from './EarningsForecast';
import ChartSection from './ChartSection';
import CurrentEarnings from './CurrentEarnings';
import PreviousEarningsList from './PreviousEarningsList';
import { useCompanyEarningModalStyles } from './CompanyEarningModal.styles';

interface CompanyEarningModalProps {
  open: boolean;
  onClose: () => void;
  earningsData: CompanyEarningsInfo;
}

const CompanyEarningModal = ({
  open,
  onClose,
  earningsData,
}: CompanyEarningModalProps) => {
  const styles = useCompanyEarningModalStyles();
  const [showEstimates, setShowEstimates] = useState(false);

  const {
    stock,
    currentPrice,
    priceChange,
    priceChangePercent,
    nextEarnings,
    currentEarnings,
    previousEarnings,
    quarters,
    revenueEstimate,
    epsEstimate,
  } = earningsData;

  const chartData = quarters.map((q) => ({
    label: q.quarter,
    eps: q.eps,
    revenue: q.revenue,
  }));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      sx={styles.dialog}
      slotProps={{
        paper: {
          sx: styles.dialogPaper,
        },
      }}
    >
      <DialogContent sx={styles.content}>
        <StockHeader
          stock={stock}
          currentPrice={currentPrice}
          priceChange={priceChange}
          priceChangePercent={priceChangePercent}
          onClose={onClose}
        />

        <Box sx={styles.separator} />

        <EarningsForecast
          nextEarnings={nextEarnings}
          revenueEstimate={revenueEstimate}
          epsEstimate={epsEstimate}
        />

        <Box sx={styles.separator} />

        <ChartSection
          chartData={chartData}
          showEstimates={showEstimates}
          onToggleEstimates={() => setShowEstimates(!showEstimates)}
        />

        <Box sx={styles.separator} />

        <Box sx={styles.watchButtonContainer}>
          <Button sx={styles.watchButton}>
            {COMPONENT_LABELS.WHAT_TO_WATCH_FOR}
            <Chip
              label={COMPONENT_LABELS.AI_GENERATED}
              sx={styles.aiChip}
              size="small"
            />
          </Button>
        </Box>

        <Box sx={styles.separator} />

        {currentEarnings && <CurrentEarnings earnings={currentEarnings} />}

        <Box sx={styles.separator} />

        <PreviousEarningsList earnings={previousEarnings} />
      </DialogContent>
    </Dialog>
  );
};

export default CompanyEarningModal;

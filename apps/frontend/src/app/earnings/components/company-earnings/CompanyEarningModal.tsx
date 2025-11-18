import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  Chip,
  useTheme,
} from '@mui/material';
import { CompanyEarningsInfo } from './CompanyEarningsData';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { ComponentLabels } from '../../utils/constants';
import StockHeader from './StockHeader';
import EarningsForecast from './EarningsForecast';
import ChartSection from './ChartSection';

interface CompanyEarningModalProps {
  open: boolean;
  onClose: () => void;
  earningsData: CompanyEarningsInfo;
}

const useCompanyEarningModalStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    dialog: {
      '& .MuiBackdrop-root': {
        backgroundColor: 'rgba(0, 0, 0, 0.94)',
      },
      '& .MuiDialog-container': {
        justifyContent: 'flex-end',
        alignItems: 'stretch',
      },
    },
    dialogPaper: {
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid rgba(255, 255, 255, 0.1)`,
      width: '400px',
      maxWidth: '400px',
      height: '100vh',
      maxHeight: '100vh',
      margin: 0,
      borderRadius: 0,
      borderLeft: `1px solid rgba(255, 255, 255, 0.1)`,
    },
    content: {
      ...commonStyles.backgroundColor(themeColors.black),
      ...commonStyles.padding(3),
      ...commonStyles.flexColumnGap(0),
      overflowY: 'auto',
      height: '100%',
    },
    separator: {
      width: '100%',
      height: '1px',
      backgroundImage:
        'repeating-linear-gradient(to right, rgba(79, 195, 247, 0.5) 0px, rgba(79, 195, 247, 0.5) 2px, transparent 2px, transparent 4px)',
      ...commonStyles.my(2),
    },
    watchButton: {
      backgroundColor: '#00BCD4',
      color: themeColors.white,
      borderRadius: theme.spacing(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      fontSize: '14px',
      fontWeight: 500,
      border: 'none',
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      justifyContent: 'center',
      '&:hover': {
        backgroundColor: '#00ACC1',
      },
    },
    aiChip: {
      backgroundColor: '#FFFFFF',
      color: '#00BCD4',
      fontSize: '11px',
      height: '24px',
      fontWeight: 500,
      '& .MuiChip-label': {
        padding: theme.spacing(0, 1),
      },
    },
  };
};

const CompanyEarningModal = ({
  open,
  onClose,
  earningsData,
}: CompanyEarningModalProps) => {
  const styles = useCompanyEarningModalStyles();
  const commonStyles = useCommonStyles();
  const [showEstimates, setShowEstimates] = useState(false);

  const {
    stock,
    currentPrice,
    priceChange,
    priceChangePercent,
    nextEarnings,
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

        <Box sx={{ ...commonStyles.flexAlignCenter, ...commonStyles.mb(1) }}>
          <Button sx={styles.watchButton}>
            {ComponentLabels.WHAT_TO_WATCH_FOR}
            <Chip
              label={ComponentLabels.AI_GENERATED}
              sx={styles.aiChip}
              size="small"
            />
          </Button>
        </Box>

        <Box sx={styles.separator} />

        <Box sx={{ ...commonStyles.flexColumnGap(0.5) }}>
          <Typography
            variant="body1"
            color="whiteText"
            sx={{ color: themeColors.white, fontSize: '16px', fontWeight: 500 }}
          >
            {ComponentLabels.Q3_2025_EARNINGS}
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
            {previousEarnings.date}
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default CompanyEarningModal;

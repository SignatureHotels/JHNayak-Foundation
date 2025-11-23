import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  Chip,
  useTheme,
  alpha,
} from '@mui/material';
import { CompanyEarningsInfo } from './CompanyEarningsData';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { themeColors } from '../../../../theme/palette';
import { COMPONENT_COLORS, COMPONENT_LABELS } from '../../utils/constants';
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
        ...commonStyles.backgroundColor(alpha(themeColors.black, 0.94)),
      },
      '& .MuiDialog-container': {
        justifyContent: 'flex-end', // Dialog positioning - acceptable
        alignItems: 'stretch', // Dialog alignment - acceptable
      },
    },
    dialogPaper: {
      ...commonStyles.backgroundColor(themeColors.black),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      width: '400px',
      maxWidth: '400px',
      height: '100vh',
      maxHeight: '100vh',
      margin: 0,
      borderRadius: 0,
      borderLeft: `1px solid ${alpha(themeColors.white, 0.1)}`,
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
      backgroundImage: `repeating-linear-gradient(to right, ${alpha(themeColors.lightBlue, 0.5)} 0px, ${alpha(themeColors.lightBlue, 0.5)} 2px, transparent 2px, transparent 4px)`,
      ...commonStyles.my(2),
    },
    watchButtonContainer: {
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      ...commonStyles.mb(1),
    },
    watchButton: {
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN),
      color: themeColors.white,
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1),
      textTransform: 'none' as const,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight,
      border: 'none',
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
      width: '100%',
      justifyContent: 'center', // Button content alignment - acceptable
      '&:hover': {
        ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN_HOVER),
      },
    },
    aiChip: {
      ...commonStyles.backgroundColor(themeColors.white),
      color: COMPONENT_COLORS.BUTTON_CYAN,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      height: '24px',
      fontWeight: theme.typography.button.fontWeight,
      '& .MuiChip-label': {
        ...commonStyles.paddingX(1),
        ...commonStyles.paddingY(0),
      },
    },
    previousEarningsContainer: {
      ...commonStyles.flexColumnGap(0.5),
    },
    previousEarningsTitle: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight,
    },
    previousEarningsDate: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
  };
};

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

        <Box sx={styles.previousEarningsContainer}>
          <Typography
            variant="body1"
            sx={styles.previousEarningsTitle}
          >
            {COMPONENT_LABELS.Q3_2025_EARNINGS}
          </Typography>
          <Typography
            variant="body2"
            sx={styles.previousEarningsDate}
          >
            {previousEarnings.date}
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default CompanyEarningModal;

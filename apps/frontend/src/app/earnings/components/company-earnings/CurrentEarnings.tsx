import { Box, Typography, Button, useTheme, alpha } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS, COMPONENT_LABELS } from '../../utils/constants';
import { EarningsWithActuals } from './companyearningsdata';
import {
  formatCurrencyBillion,
  formatCurrency,
  formatPercentageChange,
} from '../../../../utils';

interface CurrentEarningsProps {
  earnings: EarningsWithActuals;
}

const useCurrentEarningsStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(1.5),
    },
    headerContainer: {
      ...commonStyles.flexColumnGap(0.5),
      ...commonStyles.mb(1),
    },
    titleText: {
      color: themeColors.white,
      fontSize: theme.typography.h6.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight,
    },
    dateText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    cardLayout: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      ...commonStyles.flexColumnGap(1.5),
    },
    metricsContainer: {
      ...commonStyles.flexColumnGap(1.5),
    },
    metricRow: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      width: '100%',
    },
    metricLabel: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
      minWidth: '40px',
    },
    metricValuesContainer: {
      ...commonStyles.flexRowGap(1.5),
      ...commonStyles.flexAlignCenter,
      flex: 1,
      ...commonStyles.flexJustifyBetween,
    },
    estimateValue: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    actualValue: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    beatPercent: {
      color: COMPONENT_COLORS.PRICE_POSITIVE,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    transcriptButton: {
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN),
      color: themeColors.white,
      ...commonStyles.borderRadius(0.75),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.25),
      textTransform: 'none' as const,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight,
      border: 'none',
      width: '100%',
      ...commonStyles.mt(0.5),
      '&:hover': {
        ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN_HOVER),
      },
    },
  };
};

const CurrentEarnings = ({ earnings }: CurrentEarningsProps) => {
  const styles = useCurrentEarningsStyles();

  return (
    <Box sx={styles.container}>
      {/* Title and Date outside the card */}
      <Box sx={styles.headerContainer}>
        <Typography variant="h6" sx={styles.titleText}>
          {earnings.quarter} Earnings
        </Typography>
        <Typography variant="body2" sx={styles.dateText}>
          {earnings.date}
        </Typography>
      </Box>

      {/* Card with metrics and button */}
      <CardLayout variant="grey" marginBottom={0} sx={styles.cardLayout}>
        <Box sx={styles.metricsContainer}>
          {/* Revenue Metric */}
          <Box sx={styles.metricRow}>
            <Typography sx={styles.metricLabel}>REV</Typography>
            <Box sx={styles.metricValuesContainer}>
              <Typography sx={styles.estimateValue}>
                {formatCurrencyBillion(earnings.revenueEstimate)} (
                {COMPONENT_LABELS.EST})
              </Typography>
              <Typography sx={styles.actualValue}>
                {formatCurrencyBillion(earnings.revenueActual)}
              </Typography>
              <Typography sx={styles.beatPercent}>
                {formatPercentageChange(earnings.revenueBeatPercent, 2)}
              </Typography>
            </Box>
          </Box>

          {/* EPS Metric */}
          <Box sx={styles.metricRow}>
            <Typography sx={styles.metricLabel}>EPS</Typography>
            <Box sx={styles.metricValuesContainer}>
              <Typography sx={styles.estimateValue}>
                {formatCurrency(earnings.epsEstimate, 2)} (
                {COMPONENT_LABELS.EST})
              </Typography>
              <Typography sx={styles.actualValue}>
                {formatCurrency(earnings.epsActual, 2)}
              </Typography>
              <Typography sx={styles.beatPercent}>
                {formatPercentageChange(earnings.epsBeatPercent, 2)}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Button sx={styles.transcriptButton}>
          {COMPONENT_LABELS.VIEW_LAST_TRANSCRIPT}
        </Button>
      </CardLayout>
    </Box>
  );
};

export default CurrentEarnings;

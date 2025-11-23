import { Box, Typography, Chip, useTheme, alpha } from '@mui/material';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS, COMPONENT_LABELS } from '../../utils/constants';
import { EarningsWithActuals } from './companyearningsdata';
import {
  formatCurrencyBillion,
  formatCurrency,
  formatPercentageChange,
} from '../../../../utils';

interface PreviousEarningsListProps {
  earnings: EarningsWithActuals[];
}

const usePreviousEarningsListStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    container: {
      ...commonStyles.flexColumnGap(2),
    },
    title: {
      color: themeColors.white,
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight,
      ...commonStyles.mb(1),
    },
    earningsList: {
      ...commonStyles.flexColumnGap(1.5),
    },
    earningsCard: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
      display: 'grid',
      gridTemplateColumns: 'auto auto 1fr 1fr',
      gap: theme.spacing(2),
      ...commonStyles.flexAlignStart,
    },
    column1: {
      ...commonStyles.flexColumnGap(0.5),
      minWidth: '100px',
    },
    quarterText: {
      color: themeColors.lightBlue,
      fontSize: theme.typography.body1.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body1.fontWeight,
    },
    dateText: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    column2: {
      ...commonStyles.flexColumnGap(0.75),
      ...commonStyles.flexAlignStart,
      minWidth: '120px',
    },
    beatChip: (isPositive: boolean) => ({
      ...commonStyles.backgroundColor(
        isPositive
          ? alpha(COMPONENT_COLORS.PRICE_POSITIVE, 0.2)
          : alpha(COMPONENT_COLORS.PRICE_NEGATIVE, 0.2)
      ),
      color: isPositive
        ? COMPONENT_COLORS.PRICE_POSITIVE
        : COMPONENT_COLORS.PRICE_NEGATIVE,
      fontSize: theme.typography.caption.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.button.fontWeight,
      height: '24px',
      border: `1px solid ${
        isPositive
          ? alpha(COMPONENT_COLORS.PRICE_POSITIVE, 0.3)
          : alpha(COMPONENT_COLORS.PRICE_NEGATIVE, 0.3)
      }`,
      '& .MuiChip-label': {
        ...commonStyles.paddingX(1),
        ...commonStyles.paddingY(0),
      },
    }),
    column3: {
      ...commonStyles.flexColumnGap(0.75),
      ...commonStyles.flexAlignStart,
    },
    column4: {
      ...commonStyles.flexColumnGap(0.75),
      ...commonStyles.flexAlignStart,
    },
    metricColumn: {
      ...commonStyles.flexColumnGap(0.75),
    },
    metricLabel: {
      color: alpha(themeColors.white, 0.7),
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
    metricValue: {
      color: themeColors.white,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.body2.fontWeight,
    },
  };
};

const PreviousEarningsList = ({ earnings }: PreviousEarningsListProps) => {
  const styles = usePreviousEarningsListStyles();

  return (
    <Box sx={styles.container}>
      <Typography variant="body1" sx={styles.title}>
        {COMPONENT_LABELS.PREVIOUS_EARNINGS}
      </Typography>
      <Box sx={styles.earningsList}>
        {earnings.map((earningsItem, index) => {
          const revenueIsPositive = earningsItem.revenueBeatPercent >= 0;
          const epsIsPositive = earningsItem.epsBeatPercent >= 0;

          return (
            <Box key={index} sx={styles.earningsCard}>
              {/* Column 1: Quarter and Date */}
              <Box sx={styles.column1}>
                <Typography variant="body1" sx={styles.quarterText}>
                  {earningsItem.quarter}
                </Typography>
                <Typography variant="body2" sx={styles.dateText}>
                  {earningsItem.date}
                </Typography>
              </Box>

              {/* Column 2: Beat Chips */}
              <Box sx={styles.column2}>
                <Chip
                  label={`Rev Beat ${formatPercentageChange(
                    earningsItem.revenueBeatPercent,
                    2
                  )}`}
                  sx={styles.beatChip(revenueIsPositive)}
                  size="small"
                />
                <Chip
                  label={`EPS Beat ${formatPercentageChange(
                    earningsItem.epsBeatPercent,
                    2
                  )}`}
                  sx={styles.beatChip(epsIsPositive)}
                  size="small"
                />
              </Box>

              {/* Column 3: Revenue Metrics */}
              <Box sx={styles.column3}>
                <Box sx={styles.metricColumn}>
                  <Typography sx={styles.metricLabel}>Expected</Typography>
                  <Typography sx={styles.metricValue}>
                    {formatCurrencyBillion(earningsItem.revenueEstimate)}
                  </Typography>
                </Box>
                <Box sx={styles.metricColumn}>
                  <Typography sx={styles.metricLabel}>Actual</Typography>
                  <Typography sx={styles.metricValue}>
                    {formatCurrencyBillion(earningsItem.revenueActual)}
                  </Typography>
                </Box>
              </Box>

              {/* Column 4: EPS Metrics */}
              <Box sx={styles.column4}>
                <Box sx={styles.metricColumn}>
                  <Typography sx={styles.metricLabel}>Expected</Typography>
                  <Typography sx={styles.metricValue}>
                    {formatCurrency(earningsItem.epsEstimate, 2)}
                  </Typography>
                </Box>
                <Box sx={styles.metricColumn}>
                  <Typography sx={styles.metricLabel}>Actual</Typography>
                  <Typography sx={styles.metricValue}>
                    {formatCurrency(earningsItem.epsActual, 2)}
                  </Typography>
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default PreviousEarningsList;

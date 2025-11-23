import { Box, Typography, useTheme, alpha } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { COMPONENT_COLORS, COMPONENT_LABELS } from '../../utils/constants';
import { EarningsData } from './companyearningsdata';
import { formatCurrencyBillion, formatCurrency } from '../../../../utils';

interface EarningsForecastProps {
  nextEarnings: EarningsData;
  revenueEstimate: number;
  epsEstimate: number;
}

const useEarningsForecastStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    cardLayout: {
      ...commonStyles.backgroundColor(themeColors.grey2),
      ...commonStyles.padding(2),
      ...commonStyles.borderRadius(1.5),
      border: `1px solid ${alpha(themeColors.white, 0.1)}`,
    },
    container: {
      ...commonStyles.flexColumnGap(1),
    },
    titleText: {
      color: themeColors.white,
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
    separator: {
      width: '100%',
      height: '1px',
      ...commonStyles.backgroundColor(alpha(themeColors.white, 0.1)),
      ...commonStyles.my(1),
    },
    estimatesContainer: {
      ...commonStyles.flexRowGap(2),
      ...commonStyles.mt(1),
    },
    estimateButton: {
      ...commonStyles.backgroundColor(COMPONENT_COLORS.BUTTON_CYAN),
      ...commonStyles.borderRadius(1),
      ...commonStyles.paddingX(2),
      ...commonStyles.paddingY(1.5),
      border: 'none',
      flex: 1,
      ...commonStyles.flexRowGap(0),
      ...commonStyles.flexAlignCenter,
      justifyContent: 'center',
    },
    estimateValue: {
      color: themeColors.black,
      fontSize: theme.typography.body2.fontSize,
      fontFamily: theme.typography.fontFamily,
      fontWeight: theme.typography.h6.fontWeight,
    },
  };
};

const EarningsForecast = ({
  nextEarnings,
  revenueEstimate,
  epsEstimate,
}: EarningsForecastProps) => {
  const styles = useEarningsForecastStyles();

  return (
    <CardLayout variant="grey" marginBottom={1} sx={styles.cardLayout}>
      <Box sx={styles.container}>
        <Typography variant="body1" sx={styles.titleText}>
          {COMPONENT_LABELS.Q4_2025_EARNINGS} in {nextEarnings.daysUntil}{' '}
          {COMPONENT_LABELS.IN_DAYS}
        </Typography>
        <Typography variant="body2" sx={styles.dateText}>
          {nextEarnings.date}
        </Typography>
        <Box sx={styles.separator} />
        <Box sx={styles.estimatesContainer}>
          <Box sx={styles.estimateButton}>
            <Typography sx={styles.estimateValue}>
              {formatCurrencyBillion(revenueEstimate)} ({COMPONENT_LABELS.EST})
            </Typography>
          </Box>
          <Box sx={styles.estimateButton}>
            <Typography sx={styles.estimateValue}>
              {formatCurrency(epsEstimate, 2)} ({COMPONENT_LABELS.EST})
            </Typography>
          </Box>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default EarningsForecast;

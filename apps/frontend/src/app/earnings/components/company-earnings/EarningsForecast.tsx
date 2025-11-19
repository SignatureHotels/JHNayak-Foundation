import { Box, Typography, useTheme } from '@mui/material';
import { CardLayout } from '../../../../components/card-layout';
import { themeColors } from '../../../../theme/palette';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';
import { ComponentColors, ComponentLabels } from '../../utils/constants';
import { EarningsData } from './CompanyEarningsData';

interface EarningsForecastProps {
  nextEarnings: EarningsData;
  revenueEstimate: number;
  epsEstimate: number;
}

const useEarningsForecastStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    estimateButton: {
      backgroundColor: '#00BCD4',
      borderRadius: theme.spacing(1),
      padding: theme.spacing(1.5, 2),
      border: 'none',
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    estimateValue: {
      color: '#000000',
      fontSize: '14px',
      fontWeight: 600,
    },
  };
};

const EarningsForecast = ({
  nextEarnings,
  revenueEstimate,
  epsEstimate,
}: EarningsForecastProps) => {
  const styles = useEarningsForecastStyles();
  const commonStyles = useCommonStyles();
  const theme = useTheme();

  const formatRevenue = (value: number) => `$${value.toFixed(2)}b`;

  return (
    <CardLayout
      variant="grey"
      marginBottom={1}
      sx={{
        backgroundColor: themeColors.grey2,
        padding: theme.spacing(2),
        borderRadius: theme.spacing(1.5),
        border: `1px solid ${ComponentColors.BORDER_DEFAULT}`,
      }}
    >
      <Box sx={{ ...commonStyles.flexColumnGap(1) }}>
        <Typography
          variant="body1"
          color="whiteText"
          sx={{ color: themeColors.white, fontSize: '16px', fontWeight: 500 }}
        >
          {ComponentLabels.Q4_2025_EARNINGS} in {nextEarnings.daysUntil}{' '}
          {ComponentLabels.IN_DAYS}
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
          {nextEarnings.date}
        </Typography>
        <Box
          sx={{
            width: '100%',
            height: '1px',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            ...commonStyles.my(1),
          }}
        />
        <Box sx={{ ...commonStyles.flexRowGap(2), ...commonStyles.mt(1) }}>
          <Box sx={styles.estimateButton}>
            <Typography sx={styles.estimateValue}>
              {formatRevenue(revenueEstimate)} ({ComponentLabels.EST})
            </Typography>
          </Box>
          <Box sx={styles.estimateButton}>
            <Typography sx={styles.estimateValue}>
              ${epsEstimate.toFixed(2)} ({ComponentLabels.EST})
            </Typography>
          </Box>
        </Box>
      </Box>
    </CardLayout>
  );
};

export default EarningsForecast;


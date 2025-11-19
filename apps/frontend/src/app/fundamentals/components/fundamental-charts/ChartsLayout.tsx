import { Box, useTheme } from '@mui/material';
import CardLayout from '../../../../components/card-layout/CardLayout';
import PriceChart from './PriceChart';
import ValuationChart from './ValuationChart';
import RevenueChart from './RevenueChart';
import EBIDTAChart from './EBIDTAChart';
import FreeCashFlowChart from './FreeCahshFlowChart';
import CashDepthChart from './CashDepthChart';
import ReturnCapitalChart from './ReturnCapitalChart';
import ShareChart from './ShareChart';
import RatioChart from './RatioChart';
import EPSChart from './EPSChart';
import DividendChart from './DividendChart';
import IncomeChart from './IncomeChart';

const useChartsLayoutStyles = () => {
  const theme = useTheme();

  return {
    container: {
      width: '100%',
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gridTemplateRows: 'repeat(4, 1fr)',
      gap: theme.spacing(2),
      marginTop: theme.spacing(2),
    },
    chartCard: {
      width: '100%',
      height: '380px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
  };
};

const ChartsLayout = () => {
  const styles = useChartsLayoutStyles();

  return (
    <Box sx={styles.container}>
      {Array.from({ length: 12 }).map((_, index) => (
        <CardLayout key={index} variant="black" sx={styles.chartCard}>
          {index === 0 ? (
            <PriceChart />
          ) : index === 1 ? (
            <ValuationChart />
          ) : index === 2 ? (
            <RevenueChart />
          ) : index === 3 ? (
            <EBIDTAChart />
          ) : index === 4 ? (
            <IncomeChart />
          ) : index === 5 ? (
            <FreeCashFlowChart />
          ) : index === 6 ? (
            <EPSChart />
          ) : index === 7 ? (
            <CashDepthChart />
          ) : index === 8 ? (
            <ReturnCapitalChart />
          ) : index === 9 ? (
            <ShareChart />
          ) : index === 10 ? (
            <RatioChart />
          ) : index === 11 ? (
            <DividendChart />
          ) : (
            <Box />
          )}
        </CardLayout>
      ))}
    </Box>
  );
};

export default ChartsLayout;

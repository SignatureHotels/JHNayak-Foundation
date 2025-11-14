import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components';
import PortfolioValueChart from './PortfolioValueChart';
import { Box } from '@mui/material';

const PortfolioValue = () => {
  return (
    <CardLayout height={'100%'}>
      <Box marginBottom={2}>
        <SectionHeader title="Portfolio Value" innerHeader />
      </Box>
      <PortfolioValueChart />
    </CardLayout>
  );
};

export default PortfolioValue;

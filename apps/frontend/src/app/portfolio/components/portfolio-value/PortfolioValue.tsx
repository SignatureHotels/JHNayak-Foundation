import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components';
import PortfolioValueChart from './PortfolioValueChart';
import { Box } from '@mui/material';
import { usePortfolioValueStyles } from './PortfolioValue.styles';
import { portfolioValueData } from '../../dummy-data/portfolio-value-data';

interface PortfolioValueProps {
  data?: typeof portfolioValueData;
}

const PortfolioValue = ({ data = portfolioValueData }: PortfolioValueProps) => {
  const styles = usePortfolioValueStyles();

  return (
    <CardLayout height="100%">
      <Box sx={styles.headerContainer}>
        <SectionHeader title="Portfolio Value" innerHeader />
      </Box>
      <PortfolioValueChart data={data} />
    </CardLayout>
  );
};

export default PortfolioValue;

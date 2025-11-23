import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components';
import PortfolioValueChart from './PortfolioValueChart';
import { Box } from '@mui/material';
import { useCommonStyles } from '../../../../assets/styles/commonStyles';

const usePortfolioValueStyles = () => {
  const commonStyles = useCommonStyles();

  return {
    headerContainer: {
      ...commonStyles.mb(2),
    },
  };
};

const PortfolioValue = () => {
  const styles = usePortfolioValueStyles();

  return (
    <CardLayout height="100%">
      <Box sx={styles.headerContainer}>
        <SectionHeader title="Portfolio Value" innerHeader />
      </Box>
      <PortfolioValueChart />
    </CardLayout>
  );
};

export default PortfolioValue;

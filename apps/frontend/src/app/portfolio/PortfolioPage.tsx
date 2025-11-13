import { SectionHeader } from '../../components';
import CommonContainer from '../../components/common-container/CommonContainer';
import SectionHeaderComponent from './components/SectionHeaderComponent';
import PortfolioCardFlex from './components/PortfolioCardFlex';
import { lazy } from 'react';

const StocksGrid = lazy(() => import('./components/StocksGrid'));

const PortfolioPage = () => {
  return (
    <CommonContainer>
      <SectionHeader
        title="Portfolio"
        rightComponent={<SectionHeaderComponent />}
      />

      <PortfolioCardFlex />

      <StocksGrid />
    </CommonContainer>
  );
};

export default PortfolioPage;

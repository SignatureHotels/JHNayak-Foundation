import { SectionHeader } from '../../components';
import CommonContainer from '../../components/common-container/CommonContainer';
import SectionHeaderComponent from './components/SectionHeaderComponent';

const PortfolioPage = () => {
  return (
    <CommonContainer>
      <SectionHeader
        title="Portfolio"
        rightComponent={<SectionHeaderComponent />}
      />
    </CommonContainer>
  );
};

export default PortfolioPage;

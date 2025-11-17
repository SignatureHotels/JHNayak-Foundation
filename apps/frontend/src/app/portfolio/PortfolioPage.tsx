import { SectionHeader } from '../../components';
import CommonContainer from '../../components/common-container/CommonContainer';
import SectionHeaderComponent from './components/SectionHeaderComponent';
import PortfolioCardFlex from './components/PortfolioCardFlex';
import { lazy } from 'react';
import News from './components/news/News';
import { Grid } from '@mui/material';
import UpcomingEarnings from './components/upcoming-earnings/UpcomingEarnings';
import Alerts from './components/alerts/Alerts';
import SectorAllocation from './components/sector-allocation/SectorAllocation';
import PortfolioValue from './components/portfolio-value/PortfolioValue';
import PortfolioAnalysis from './components/portfolio-analysis/PortfolioAnalysis';
import PortfolioDropdown from './components/portfolio-dropdown/PortfolioDropdown';

const StocksGrid = lazy(() => import('./components/stocks-grid/StocksGrid'));

const PortfolioPage = () => {
  return (
    <CommonContainer paddingBottom={5}>
      <SectionHeader
        leftComponent={<PortfolioDropdown />}
        rightComponent={<SectionHeaderComponent />}
      />

      <PortfolioCardFlex />

      <StocksGrid />

      <Grid container spacing={2} paddingTop={3}>
        <Grid size={{ xs: 12, md: 8, lg: 6, xl: 6 }} height={500}>
          <News />
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }} height={500}>
          <UpcomingEarnings />
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }} height={500}>
          <Alerts />
        </Grid>
      </Grid>

      <Grid container spacing={2} paddingTop={3}>
        <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} height={600}>
          <SectorAllocation />
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} height={600}>
          <PortfolioValue />
        </Grid>
      </Grid>

      <PortfolioAnalysis />
    </CommonContainer>
  );
};

export default PortfolioPage;

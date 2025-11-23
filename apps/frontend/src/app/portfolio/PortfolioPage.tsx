import { SectionHeader, LoadingFallbackComponents } from '../../components';
import CommonContainer from '../../components/common-container/CommonContainer';
import SectionHeaderComponent from './components/SectionHeaderComponent';
import PortfolioCardFlex from './components/PortfolioCardFlex';
import { lazy, Suspense, useState } from 'react';
import { Grid, Box, IconButton, useTheme, alpha } from '@mui/material';
import Icon from '@mdi/react';
import { useCommonStyles } from '../../assets/styles/commonStyles';
import { themeColors } from '../../theme/palette';
import { ComponentIcons } from './utils/constants';
import PortfolioDropdown from './components/portfolio-dropdown/PortfolioDropdown';
import DeletePortfolioModal from './components/delete-portfolio/DeletePortfolioModal';

// Lazy load components
const StocksGrid = lazy(() => import('./components/stocks-grid/StocksGrid'));
const News = lazy(() => import('./components/news/News'));
const UpcomingEarnings = lazy(
  () => import('./components/upcoming-earnings/UpcomingEarnings')
);
const Alerts = lazy(() => import('./components/alerts/Alerts'));
const SectorAllocation = lazy(
  () => import('./components/sector-allocation/SectorAllocation')
);
const PortfolioValue = lazy(
  () => import('./components/portfolio-value/PortfolioValue')
);
const PortfolioAnalysis = lazy(
  () => import('./components/portfolio-analysis/PortfolioAnalysis')
);

const usePortfolioPageStyles = () => {
  const theme = useTheme();
  const commonStyles = useCommonStyles();

  return {
    portfolioHeaderContainer: {
      ...commonStyles.flexRowGap(1),
      ...commonStyles.flexAlignCenter,
    },
    deleteButton: {
      color: themeColors.red,
      ...commonStyles.padding(0.5),
      '&:hover': {
        backgroundColor: alpha(themeColors.red, 0.1),
      },
    },
    firstGridContainer: {
      ...commonStyles.paddingTop(3),
    },
    secondGridContainer: {
      ...commonStyles.paddingTop(3),
    },
    gridItemSmall: {
      height: theme.spacing(62.5), // 500px = 62.5 * 8px
    },
    gridItemLarge: {
      height: theme.spacing(75), // 600px = 75 * 8px
    },
  };
};

const PortfolioPage = () => {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const styles = usePortfolioPageStyles();

  const handleOpenDeleteModal = () => {
    setDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = () => {
    setDeleteModalOpen(false);
  };

  const handleDeletePortfolio = () => {
    // Handle delete portfolio logic here
    console.log('Portfolio deleted');
  };

  return (
    <CommonContainer paddingBottom={5}>
      <SectionHeader
        leftComponent={
          <Box sx={styles.portfolioHeaderContainer}>
            <PortfolioDropdown />
            <IconButton
              onClick={handleOpenDeleteModal}
              sx={styles.deleteButton}
              size="small"
            >
              <Icon path={ComponentIcons.DELETE} size={1} />
            </IconButton>
          </Box>
        }
        rightComponent={<SectionHeaderComponent />}
      />

      <PortfolioCardFlex />

      <Suspense fallback={<LoadingFallbackComponents />}>
        <StocksGrid />
      </Suspense>

      <Grid container spacing={2} sx={styles.firstGridContainer}>
        <Grid size={{ xs: 12, md: 8, lg: 6, xl: 6 }} sx={styles.gridItemSmall}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <News />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }} sx={styles.gridItemSmall}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <UpcomingEarnings />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 4, lg: 3, xl: 3 }} sx={styles.gridItemSmall}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <Alerts />
          </Suspense>
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={styles.secondGridContainer}>
        <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} sx={styles.gridItemLarge}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <SectorAllocation />
          </Suspense>
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 6, xl: 6 }} sx={styles.gridItemLarge}>
          <Suspense fallback={<LoadingFallbackComponents />}>
            <PortfolioValue />
          </Suspense>
        </Grid>
      </Grid>

      <Suspense fallback={<LoadingFallbackComponents />}>
        <PortfolioAnalysis />
      </Suspense>

      <DeletePortfolioModal
        open={deleteModalOpen}
        onClose={handleCloseDeleteModal}
        onDelete={handleDeletePortfolio}
      />
    </CommonContainer>
  );
};

export default PortfolioPage;

import { SectionHeader, LoadingFallbackComponents } from '../../../../components';
import { CardLayout } from '../../../../components/card-layout';
import { SectorAllocationChart } from './';
import { usePortfolioSectorWiseAllocation } from '../../../../api-hooks/portfolio/usePortfolioSectorWiseAllocation';
import { useUserSectorWiseAllocation } from '../../../../api-hooks/portfolio/useUserPortfolioData';
import { Box, Typography } from '@mui/material';

interface SectorAllocationProps {
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
}

const SectorAllocation = ({
  viewMode = 'market',
  portfolioId = 0,
  activeCountry,
}: SectorAllocationProps) => {
  const portfolioAllocationQuery = usePortfolioSectorWiseAllocation(
    portfolioId,
    true,
    { enabled: viewMode === 'portfolio' }
  );
  const userAllocationQuery = useUserSectorWiseAllocation(
    activeCountry,
    true,
    { enabled: viewMode === 'market' }
  );

  const {
    data: sectorAllocationData,
    isLoading,
    error,
    ref,
  } = viewMode === 'portfolio' ? portfolioAllocationQuery : userAllocationQuery;

  if (isLoading) {
    return (
      <CardLayout ref={ref} height="100%">
        <SectionHeader title="Sector Allocation" innerHeader />
        <LoadingFallbackComponents minHeight={300} />
      </CardLayout>
    );
  }

  if (error || (!isLoading && (!sectorAllocationData || sectorAllocationData.length === 0))) {
    return (
      <CardLayout ref={ref} height="100%">
        <SectionHeader title="Sector Allocation" innerHeader />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: 300,
          }}
        >
          <Typography variant="body2" color="textSecondary">
            No sector allocation data present
          </Typography>
        </Box>
      </CardLayout>
    );
  }

  return (
    <CardLayout ref={ref} height="100%">
      <SectionHeader title="Sector Allocation" innerHeader />
      <SectorAllocationChart
        data={sectorAllocationData}
      />
    </CardLayout>
  );
};

export default SectorAllocation;

import { SectionHeader, LoadingFallbackComponents } from '../../../../components';
import { CardLayout } from '../../../../components/card-layout';
import { SectorAllocationChart } from './';
import { usePortfolioSectorWiseAllocation } from '../../../../api-hooks/portfolio/usePortfolioSectorWiseAllocation';
import { Box, Typography } from '@mui/material';

interface SectorAllocationProps {
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
  /** Scoped sector rows from semantic view (`user_id` + portfolio); omit before profile loads. */
  userId?: number;
}

const SectorAllocation = ({
  viewMode = 'market',
  portfolioId = 0,
  activeCountry,
  userId,
}: SectorAllocationProps) => {
  const {
    data: sectorAllocationData,
    isLoading,
    error,
    ref,
  } = usePortfolioSectorWiseAllocation(portfolioId, true, {
    userId,
  });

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

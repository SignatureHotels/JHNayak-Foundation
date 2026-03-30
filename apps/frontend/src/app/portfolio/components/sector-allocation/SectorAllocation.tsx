import { SectionHeader } from '../../../../components';
import { CardLayout } from '../../../../components/card-layout';
import { SectorAllocationChart } from './';

interface SectorAllocationProps {
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
}

const SectorAllocation = ({ viewMode = 'market', portfolioId = 0, activeCountry }: SectorAllocationProps) => {
  return (
    <CardLayout height="100%">
      <SectionHeader title="Sector Allocation" innerHeader />
      <SectorAllocationChart 
        viewMode={viewMode} 
        portfolioId={portfolioId} 
        activeCountry={activeCountry} 
      />
    </CardLayout>
  );
};

export default SectorAllocation;

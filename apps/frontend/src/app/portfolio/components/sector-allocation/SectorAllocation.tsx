import { SectionHeader } from '../../../../components';
import { CardLayout } from '../../../../components/card-layout';
import SectorAllocationChart from './SectorAllocationChart';
import { sectorAllocationData } from '../../dummy-data/sector-allocation-data';

interface SectorAllocationProps {
  data?: typeof sectorAllocationData;
}

const SectorAllocation = ({
  data = sectorAllocationData,
}: SectorAllocationProps) => {
  return (
    <CardLayout height="100%">
      <SectionHeader title="Sector Allocation" innerHeader />
      <SectorAllocationChart data={data} />
    </CardLayout>
  );
};

export default SectorAllocation;

import { SectionHeader } from '../../../../components';
import { CardLayout } from '../../../../components/card-layout';
import { SectorAllocationChart } from './';

const SectorAllocation = () => {
  return (
    <CardLayout height="100%">
      <SectionHeader title="Sector Allocation" innerHeader />
      <SectorAllocationChart />
    </CardLayout>
  );
};

export default SectorAllocation;

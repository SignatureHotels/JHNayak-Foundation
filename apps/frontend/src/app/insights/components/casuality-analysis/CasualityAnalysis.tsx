import { Box } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import {
  upcomingEventsData,
  driverAnalysisData,
} from '../../mock-data/casuality-analysis';
import { UpcomingEventsCard, DriverAnalysisCard, CasualityChart } from './';
import { useCasualityAnalysisStyles } from './CasualityAnalysis.styles';

interface CasualityAnalysisProps {
  stockId: number;
}

const CasualityAnalysis = ({ stockId }: CasualityAnalysisProps) => {
  const styles = useCasualityAnalysisStyles();

  // TODO: Replace mock data with API calls using stockId
  // const { data: upcomingEvents = [] } = useStockUpcomingEvents(stockId);
  // const { data: driverAnalysis = [] } = useStockDriverAnalysis(stockId);

  return (
    <CardLayout variant="black" sx={styles.mainContainer}>
      <SectionHeader title={COMPONENT_LABELS.CASUALITY_ANALYSIS} innerHeader />
      <Box sx={styles.contentWrapper}>
        {/* Left Section - Large wide box */}
        <CardLayout variant="black" sx={styles.leftSection}>
          <CasualityChart stockId={stockId} />
        </CardLayout>

        {/* Right Section - Two stacked boxes */}
        <Box sx={styles.rightSection}>
          <UpcomingEventsCard events={upcomingEventsData} />
          <DriverAnalysisCard items={driverAnalysisData} />
        </Box>
      </Box>
    </CardLayout>
  );
};

export default CasualityAnalysis;

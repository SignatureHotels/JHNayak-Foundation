import React from 'react';
import { Box } from '@mui/material';
import { COMPONENT_LABELS } from '../../utils/constants';
import { CardLayout } from '../../../../components/card-layout';
import { SectionHeader } from '../../../../components/section-header';
import { useStocksUpcomingEvents } from '../../../../api-hooks/insights/useStocksUpcomingEvents';
import { useStocksDriverAnalysis } from '../../../../api-hooks/insights/useStocksDriverAnalysis';
import { UpcomingEventsCard, DriverAnalysisCard, CasualityChart } from './';
import { useCasualityAnalysisStyles } from './CasualityAnalysis.styles';
import { Timeframe } from '../../utils/historical-price-transform';
import { PortfolioStocksDetails, StocksDetails } from '@ef-workspace/shared-utility';

interface CasualityAnalysisProps {
  stockId: number;
  ticker?: string;
  stockData?: PortfolioStocksDetails | StocksDetails | null;
  globalTimeframe: Timeframe;
}

const CasualityAnalysis = ({
  stockId,
  ticker,
  stockData,
  globalTimeframe,
}: CasualityAnalysisProps) => {
  const styles = useCasualityAnalysisStyles();

  const { data: upcomingEvents = [] } = useStocksUpcomingEvents(stockId, !!stockId);
  const { data: driverAnalysis = [] } = useStocksDriverAnalysis(stockId, !!stockId);

  const mappedUpcomingEvents = React.useMemo(() => {
    return upcomingEvents.map((event) => ({
      id: String(event.event_id),
      title: event.event_description || '',
      date: event.expected_event_time || '',
      time: '', // API doesn't provide specific time for upcoming events usually
    }));
  }, [upcomingEvents]);

  const mappedDriverAnalysis = React.useMemo(() => {
    return driverAnalysis.map((item) => ({
      id: String(item.driver_id),
      title: item.analysis_text || '',
      date: item.analyzed_date || '',
      time: item.analysis_period || '',
    }));
  }, [driverAnalysis]);

  return (
    <CardLayout variant="black" sx={styles.mainContainer}>
      <SectionHeader title={COMPONENT_LABELS.CASUALITY_ANALYSIS} innerHeader />
      <Box sx={styles.contentWrapper}>
        {/* Left Section - Large wide box */}
        <CardLayout variant="black" sx={styles.leftSection}>
          <CasualityChart
            stockId={stockId}
            ticker={ticker}
            stockData={stockData}
            globalTimeframe={globalTimeframe}
          />
        </CardLayout>

        {/* Right Section - Two stacked boxes */}
        {/* <Box sx={styles.rightSection}>
          <UpcomingEventsCard events={mappedUpcomingEvents} />
          <DriverAnalysisCard items={mappedDriverAnalysis} />
        </Box> */}
      </Box>
    </CardLayout>
  );
};

export default CasualityAnalysis;

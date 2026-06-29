import { useState } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import AiTechnicalOutlook from './components/ai-technical-outlook';
import AlphaIntelligenceBreakdown from './components/alpha-intelligence-breakdown';
import CompositeSignalIntelligence from './components/composite-signal-intelligence';
import Evidence from './components/evidence';
import IndicatorCards from './components/indicator-cards';
import TechnicalIndicatorHeader from './components/technical-indicator-header/TechnicalIndicatorHeader';
import TechnicalIndicatorAnalysis from './components/technical-indicator-analysis';
import TechnicalChart from './components/technical-chart';
import StockValues from './components/stock-values';
import { TIME_PERIOD_OPTIONS, TimePeriodValue } from './utils/constants';
import { TechnicalIndicatorColorMode } from './utils/colorMode';
import { useTechnicalIndicatorPageStyles } from './TechnicalIndicatorPage.styles';

const TechnicalIndicatorPage = () => {
  const [colorMode] = useState<TechnicalIndicatorColorMode>('dark');
  const styles = useTechnicalIndicatorPageStyles(colorMode);
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriodValue>(
    TIME_PERIOD_OPTIONS[0].value
  );

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer overflowVisible>
        <Box sx={styles.contentContainer}>
          <Box sx={styles.pageContentWrapper}>
            <Box sx={styles.headerWrapper}>
              <TechnicalIndicatorHeader />
            </Box>
            <Box sx={styles.stockValuesWrapper}>
              <StockValues colorMode={colorMode} shouldFetchWhenInView />
            </Box>
            <Box sx={styles.indicatorCardsWrapper}>
              <IndicatorCards colorMode={colorMode} shouldFetchWhenInView />
            </Box>
            <Box sx={styles.chartOutlookWrapper}>
              <TechnicalChart
                selectedPeriod={selectedPeriod}
                onPeriodChange={setSelectedPeriod}
                shouldFetchWhenInView
              />
              <Box sx={styles.outlookWrapper}>
                <AiTechnicalOutlook
                  colorMode={colorMode}
                  shouldFetchWhenInView
                />
              </Box>
            </Box>
            <Box sx={styles.evidenceWrapper}>
              <Evidence colorMode={colorMode} shouldFetchWhenInView />
            </Box>

            <Box sx={styles.analysisBreakdownWrapper}>
              <TechnicalIndicatorAnalysis
                colorMode={colorMode}
                shouldFetchWhenInView
              />
              <AlphaIntelligenceBreakdown
                colorMode={colorMode}
                shouldFetchWhenInView
              />
            </Box>
            <Box sx={styles.compositeSignalWrapper}>
              <CompositeSignalIntelligence
                colorMode={colorMode}
                shouldFetchWhenInView
              />
            </Box>

          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default TechnicalIndicatorPage;

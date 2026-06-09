import { lazy, Suspense, useState } from 'react';
import { Box } from '@mui/material';
import { LoadingFallbackComponents } from '../../components';
import CommonContainer from '../../components/common-container/CommonContainer';
import { useStockFromTicker } from '../../hooks/useStockFromTicker';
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

const AIChartBot = lazy(
  () => import('../chartroom-listening/components/ai-chatbot/AIChatBot')
);

const TechnicalIndicatorPage = () => {
  const [colorMode, setColorMode] =
    useState<TechnicalIndicatorColorMode>('dark');
  const styles = useTechnicalIndicatorPageStyles(colorMode);
  const { stockId: resolvedStockId } = useStockFromTicker();
  const stockId = resolvedStockId || 1;
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriodValue>(
    TIME_PERIOD_OPTIONS[0].value
  );

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer overflowVisible>
        <Box sx={styles.contentContainer}>
          <Box sx={styles.pageContentWrapper}>
            <Box sx={styles.headerWrapper}>
              <TechnicalIndicatorHeader
                colorMode={colorMode}
                onColorModeChange={setColorMode}
              />
            </Box>
            <Box sx={styles.stockValuesWrapper}>
              <StockValues
                colorMode={colorMode}
                selectedPeriod={selectedPeriod}
                onPeriodChange={setSelectedPeriod}
              />
            </Box>
            <Box sx={styles.indicatorCardsWrapper}>
              <IndicatorCards colorMode={colorMode} />
            </Box>
            <Box sx={styles.chartOutlookWrapper}>
              <TechnicalChart
                colorMode={colorMode}
                selectedPeriod={selectedPeriod}
              />
              <AiTechnicalOutlook colorMode={colorMode} />
            </Box>
            <Box sx={styles.evidenceWrapper}>
              <Evidence colorMode={colorMode} />
            </Box>
            <Box sx={styles.compositeSignalWrapper}>
              <CompositeSignalIntelligence colorMode={colorMode} />
            </Box>
            <Box sx={styles.analysisBreakdownWrapper}>
              <TechnicalIndicatorAnalysis colorMode={colorMode} />
              <AlphaIntelligenceBreakdown colorMode={colorMode} />
            </Box>
            {stockId && (
              <Box sx={styles.chatbotWrapper}>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <AIChartBot stockId={stockId} />
                </Suspense>
              </Box>
            )}
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default TechnicalIndicatorPage;

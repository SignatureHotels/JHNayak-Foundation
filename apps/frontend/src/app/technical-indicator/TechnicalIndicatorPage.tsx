import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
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
import { useUserPreferences } from '../../api-hooks/user-preferences';

const DEFAULT_TECHNICAL_PERIOD = TIME_PERIOD_OPTIONS[0].value;
const TECHNICAL_PERIOD_PREFERENCE_KEY = 'selectedPeriod';

const isValidTechnicalPeriod = (value: unknown): value is TimePeriodValue =>
  typeof value === 'string' &&
  TIME_PERIOD_OPTIONS.some((option) => option.value === value);

const TechnicalIndicatorPage = () => {
  const [colorMode] = useState<TechnicalIndicatorColorMode>('dark');
  const styles = useTechnicalIndicatorPageStyles(colorMode);
  const {
    preferences,
    setPreference,
    isLoading: preferencesLoading,
  } = useUserPreferences('technical-indicator', {
    [TECHNICAL_PERIOD_PREFERENCE_KEY]: DEFAULT_TECHNICAL_PERIOD,
  });
  const [preferencesApplied, setPreferencesApplied] = useState(false);
  const lastSavedPeriodRef = useRef<TimePeriodValue>(DEFAULT_TECHNICAL_PERIOD);
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriodValue>(
    DEFAULT_TECHNICAL_PERIOD
  );

  useEffect(() => {
    if (preferencesLoading || preferencesApplied) return;

    const savedPeriod = preferences[TECHNICAL_PERIOD_PREFERENCE_KEY];
    const nextPeriod = isValidTechnicalPeriod(savedPeriod)
      ? savedPeriod
      : DEFAULT_TECHNICAL_PERIOD;

    setSelectedPeriod(nextPeriod);
    lastSavedPeriodRef.current = nextPeriod;
    setPreferencesApplied(true);
  }, [preferences, preferencesApplied, preferencesLoading]);

  useEffect(() => {
    if (!preferencesApplied) return;
    if (selectedPeriod === lastSavedPeriodRef.current) return;

    lastSavedPeriodRef.current = selectedPeriod;
    setPreference(TECHNICAL_PERIOD_PREFERENCE_KEY, selectedPeriod);
  }, [preferencesApplied, selectedPeriod, setPreference]);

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
              {preferencesApplied ? (
                <TechnicalChart
                  selectedPeriod={selectedPeriod}
                  onPeriodChange={setSelectedPeriod}
                  shouldFetchWhenInView
                />
              ) : (
                <LoadingFallbackComponents minHeight={500} />
              )}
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

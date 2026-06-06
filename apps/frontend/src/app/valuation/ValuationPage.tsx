import { lazy, Suspense, useState, useEffect, useMemo } from 'react';
import { Box } from '@mui/material';
import CommonContainer from '../../components/common-container/CommonContainer';
import { LoadingFallbackComponents } from '../../components';
import { ValuationHeader } from './components/valuation-header';
import { useValuationPageStyles } from './ValuationPage.styles';
import { useStockFromTicker } from '../../hooks/useStockFromTicker';
import { useEarningsProjection, useCashFlowProjection, useProjectionTable } from '../../api-hooks/valuation/useValuationProjection';
import { AssumptionsData, ProjectionScenario } from './utils/types';
import { COMPONENT_LABELS } from './utils/constants';
import { defaultProjectionTableRequest, defaultEarningsAssumptions as initialEarningsData, defaultCashFlowAssumptions as initialCashFlowData } from './utils/default-table-params';
import { ProjectionTableRequest } from '@ef-workspace/shared-utility';
import {
  formatCurrency,
  calculateIntradayChange,
  resolveStockPriceDisplay,
} from '../../utils';
import { useRealtimePrices } from '../../api-hooks/insights/useRealtimePrices';
import { useHistoricalPriceEod } from '../../api-hooks/insights/useHistoricalPriceEod';
import { themeColors } from '../../theme/palette';

// Lazy load components
const MicroportSection = lazy(
  () => import('./components/microport-section/MicroportSection')
);
const Assumptions = lazy(() => import('./components/assumptions/Assumptions'));
const ProjectionChart = lazy(
  () => import('./components/projection-chart/ProjectionChart')
);
const ProjectionCard = lazy(
  () => import('./components/projection-card/ProjectionCard')
);
const ProjectionTable = lazy(
  () => import('./components/projection-table/ProjectionTable')
);

const ValuationPage = () => {
  const styles = useValuationPageStyles();
  const [activeMode, setActiveMode] = useState<'earnings' | 'cash_flow'>('earnings');

  // get stock data
  const { stockData, stockId, ticker, providerTicker } = useStockFromTicker();
  const localCurrency = stockData?.local_currency;

  // Assumptions Logic
  const [earningsAssumptions, setEarningsAssumptions] = useState<AssumptionsData>(initialEarningsData);
  const [cashFlowAssumptions, setCashFlowAssumptions] = useState<AssumptionsData>(initialCashFlowData);

  const [earningsParams, setEarningsParams] = useState<any>(null);
  const [cashFlowParams, setCashFlowParams] = useState<any>(null);

  const { data: earningsResult, isLoading: isEarningsLoading } = useEarningsProjection(activeMode === 'earnings' ? earningsParams : null);
  const { data: cashFlowResult, isLoading: isCashFlowLoading } = useCashFlowProjection(activeMode === 'cash_flow' ? cashFlowParams : null);

  // Projection Table Logic
  const [tableScenario, setTableScenario] = useState<ProjectionScenario>('Base');
  // Actual params used for API call
  const [tableParams, setTableParams] = useState<ProjectionTableRequest>(defaultProjectionTableRequest);
  // Draft params for UI editing
  const [draftTableParams, setDraftTableParams] = useState<ProjectionTableRequest>(defaultProjectionTableRequest);

  const { data: tableResult, isLoading: isTableLoading } = useProjectionTable(tableParams);

  // Live Price Calculation for the whole page (use providerTicker for APIs)
  const { data: realtimeBySymbol } = useRealtimePrices(providerTicker ? [providerTicker] : [], !!providerTicker);
  const { data: eodBySymbol } = useHistoricalPriceEod(providerTicker ? [providerTicker] : [], 5, !!providerTicker);

  const livePriceResult = useMemo(() => {
    if (!providerTicker) return { currentPrice: 0, percentChange: 0, status: 'error' };
    const intradayData = realtimeBySymbol?.[providerTicker];
    const eodData = eodBySymbol?.[providerTicker];
    return calculateIntradayChange(intradayData, eodData);
  }, [realtimeBySymbol, eodBySymbol, providerTicker]);

  const { currentPrice, percentChange, status } = livePriceResult;
  const isLiveOk = status === 'ok';

  // Shared display price for components
  const { displayPrice, displayChangePct: displayPercent } =
    resolveStockPriceDisplay({
      price: stockData?.last_price_local_curr,
      yfinanceClosingPrice: stockData?.yfinance_closing_price,
      dayPriceChangePct: stockData?.day_price_change_pct,
      yfinanceChangePct: stockData?.yfinance_close_price_change_pct,
      livePrice: currentPrice,
      liveChangePct: percentChange,
      hasLiveIntraday: isLiveOk,
    });

  // Update table params when stock changes
  useEffect(() => {
    if (stockId && ticker) {
      setTableParams(prev => ({
        ...prev,
        stock_id: stockId,
        ticker: providerTicker || ticker
      }));
      setDraftTableParams(prev => ({
        ...prev,
        stock_id: stockId,
        ticker: providerTicker || ticker
      }));
    }
  }, [stockId, ticker, providerTicker]);

  const handleCalculate = () => {
    if (!stockId || !ticker) return;

    if (activeMode === 'earnings') {
      const growth = parseFloat(earningsAssumptions.assumptions[1].value) / 100 || 0;
      const pe = parseFloat(earningsAssumptions.assumptions[2].value) || 0;
      const ret = parseFloat(earningsAssumptions.assumptions[3].value) / 100 || 0;

      setEarningsParams({
        stock_id: stockId,
        ticker: providerTicker || ticker,
        assumptions: {
          eps_growth: growth,
          terminal_pe: pe,
          target_return: ret,
        },
        years: 5,
      });
    } else {
      const growth = parseFloat(cashFlowAssumptions.assumptions[1].value) / 100 || 0;
      const yieldVal = parseFloat(cashFlowAssumptions.assumptions[2].value) / 100 || 0;
      const ret = parseFloat(cashFlowAssumptions.assumptions[3].value) / 100 || 0;

      setCashFlowParams({
        stock_id: stockId,
        ticker: providerTicker || ticker,
        assumptions: {
          fcf_growth: growth,
          fcf_yield: yieldVal,
          target_return: ret,
        },
        years: 5,
      });
    }
  };

  // Initial Load Only (and when mode/ticker changes)
  useEffect(() => {
    handleCalculate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stockId, ticker, activeMode]);


  // Sync Real Data to Assumptions (Metrics)
  useEffect(() => {
    if (activeMode === 'earnings' && earningsResult?.metadata) {
      const meta = earningsResult.metadata;
      const eps = meta.eps_base_usd || 0;
      const price = meta.current_price_usd || 0;
      const pe = eps !== 0 ? (price / eps).toFixed(2) : 'N/A';

      setEarningsAssumptions((prev) => {
        const newAssumptions = [...prev.assumptions];
        newAssumptions[0] = { ...newAssumptions[0], value: eps.toFixed(2) };

        const growthVal = parseFloat(prev.assumptions[1].value);
        const displayGrowth = (growthVal <= 1 && growthVal !== 0) ? growthVal * 100 : growthVal;

        return {
          ...prev,
          assumptions: newAssumptions,
          readOnlyMetrics: [
            { label: COMPONENT_LABELS.EPS_TTM, value: formatCurrency(eps, 2, localCurrency) },
            { label: COMPONENT_LABELS.CURRENT_EARNINGS_PE_TTM, value: pe },
            {
              ...prev.readOnlyMetrics[2],
              value: prev.assumptions[1].value ? `${Number(displayGrowth.toFixed(2))}%` : '-',
            },
          ],
        };
      });
    } else if (activeMode === 'cash_flow' && cashFlowResult?.metadata) {
      const meta = cashFlowResult.metadata;
      const fcf = meta.fcf_per_share_usd || 0;
      const price = meta.current_price_usd || 0;

      setCashFlowAssumptions((prev) => {
        const newAssumptions = [...prev.assumptions];
        // Update Read-only FCF Input
        newAssumptions[0] = { ...newAssumptions[0], value: fcf.toFixed(2) };

        const growthVal = parseFloat(prev.assumptions[1].value);
        const displayGrowth = (growthVal <= 1 && growthVal !== 0) ? growthVal * 100 : growthVal;

        return {
          ...prev,
          assumptions: newAssumptions,
          readOnlyMetrics: [
            { label: 'FCF/Shares (TTM)', value: formatCurrency(fcf, 2, localCurrency) },
            { label: 'Current Price', value: formatCurrency(price, 2, localCurrency) },
            {
              ...prev.readOnlyMetrics[2],
              value: prev.assumptions[1].value ? `${Number(displayGrowth.toFixed(2))}%` : '-',
            },
          ],
        };
      });
    }
  }, [earningsResult, cashFlowResult, activeMode, localCurrency]);

  const handleAssumptionChange = (index: number, value: string) => {
    if (activeMode === 'earnings') {
      setEarningsAssumptions((prev) => {
        const newAssumptions = [...prev.assumptions];
        newAssumptions[index] = { ...newAssumptions[index], value };

        const newReadOnlyMetrics = [...prev.readOnlyMetrics];
        // Sync input EPS Growth (index 1) to Read-only Metric (index 2)
        if (index === 1) {
          const val = parseFloat(value);
          const displayVal = (val <= 1 && val !== 0) ? (val * 100) : val;
          newReadOnlyMetrics[2] = { ...newReadOnlyMetrics[2], value: value ? `${Number(displayVal.toFixed(2))}%` : '-' };
        }

        return {
          ...prev,
          assumptions: newAssumptions,
          readOnlyMetrics: newReadOnlyMetrics,
        };
      });
    } else {
      setCashFlowAssumptions((prev) => {
        const newAssumptions = [...prev.assumptions];
        newAssumptions[index] = { ...newAssumptions[index], value };

        const newReadOnlyMetrics = [...prev.readOnlyMetrics];
        // Sync input FCF Growth (index 1) to Read-only Metric (index 2)
        if (index === 1) {
          const val = parseFloat(value);
          const displayVal = (val <= 1 && val !== 0) ? (val * 100) : val;
          newReadOnlyMetrics[2] = { ...newReadOnlyMetrics[2], value: value ? `${Number(displayVal.toFixed(2))}%` : '-' };
        }

        return {
          ...prev,
          assumptions: newAssumptions,
          readOnlyMetrics: newReadOnlyMetrics,
        };
      });
    }
  };

  const handleTableInputChange = (scenario: 'base_case' | 'bear_case' | 'bull_case', field: string, index: number, value: number) => {
    setDraftTableParams(prev => {
      const newScenarios = { ...prev.scenarios };
      const targetScenario = { ...newScenarios[scenario] };

      // Helper to safely update array
      // We need this cast because TS might not know key matches array type
      const updateField = (key: keyof typeof targetScenario) => {
        const val = targetScenario[key];
        if (Array.isArray(val)) {
          const arr = [...val];
          arr[index] = value;
          // @ts-ignore
          targetScenario[key] = arr;
        }
      }

      if (field === 'rev_growth' || field === 'ni_growth' || field === 'pe_low' || field === 'pe_high') {
        // @ts-ignore
        updateField(field);
      }

      newScenarios[scenario] = targetScenario;
      return { ...prev, scenarios: newScenarios };
    });
  };

  const handleTableSubmit = () => {
    setTableParams(draftTableParams);
  };

  const currentAssumptionsData = activeMode === 'earnings' ? earningsAssumptions : cashFlowAssumptions;

  // Determine user inputs for the active scenario to pass to table
  const getActiveScenarioKey = (scenario: ProjectionScenario): 'base_case' | 'bear_case' | 'bull_case' => {
    switch (scenario) {
      case 'Bear': return 'bear_case';
      case 'Bull': return 'bull_case';
      default: return 'base_case';
    }
  };

  const activeScenarioKey = getActiveScenarioKey(tableScenario);
  const userInputs = draftTableParams.scenarios[activeScenarioKey];
  const savedInputs = tableParams.scenarios[activeScenarioKey];

  return (
    <Box sx={styles.pageContainer}>
      <CommonContainer>
        <Box sx={styles.contentContainer}>
          <Box sx={styles.headerWrapper}>
            <ValuationHeader stockDetails={stockData as any} />
          </Box>
          <Box sx={styles.valuationContainer}>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <MicroportSection
                activeMode={activeMode}
                onModeChange={setActiveMode}
                stockDetails={stockData as any}
                currencyCode={localCurrency}
                livePrice={displayPrice}
                livePercent={displayPercent}
              />
            </Suspense>
            <Box sx={styles.contentRow}>
              <Box sx={styles.leftColumn}>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <Assumptions
                    data={currentAssumptionsData}
                    onAssumptionChange={handleAssumptionChange}
                    onCalculate={handleCalculate}
                    currencyCode={localCurrency}
                  />
                </Suspense>
              </Box>
              <Box sx={styles.rightColumn}>
                <Suspense fallback={<LoadingFallbackComponents />}>
                  <ProjectionChart
                    data={activeMode === 'earnings' ? earningsResult : cashFlowResult}
                    isLoading={activeMode === 'earnings' ? isEarningsLoading : isCashFlowLoading}
                    targetReturn={currentAssumptionsData.assumptions[3].value}
                  />
                </Suspense>
              </Box>
            </Box>
            <Box sx={styles.projectionCardWrapper}>
              <Suspense fallback={<LoadingFallbackComponents />}>
                <ProjectionCard
                  activeScenario={tableScenario}
                  onScenarioChange={setTableScenario}
                  stockPrice={displayPrice ?? tableResult?.meta?.current_price_usd ?? stockData?.last_price_usd}
                  marketCap={
                    tableResult?.meta?.market_cap ??
                    (((displayPrice ?? tableResult?.meta?.current_price_usd ?? stockData?.last_price_usd) &&
                      tableResult?.meta?.shares_outstanding)
                      ? (displayPrice ?? tableResult?.meta?.current_price_usd ?? stockData?.last_price_usd ?? 0) *
                      (tableResult?.meta?.shares_outstanding ?? 0)
                      : undefined)
                  }
                  sharesOutstanding={tableResult?.meta?.shares_outstanding}
                  companyName={stockData?.company_name}
                  currencyCode={localCurrency}
                />
              </Suspense>
            </Box>
            <Suspense fallback={<LoadingFallbackComponents />}>
              <ProjectionTable
                data={tableResult}
                activeScenario={tableScenario}
                onInputChange={handleTableInputChange}
                isLoading={isTableLoading}
                onSubmit={handleTableSubmit}
                userInputs={userInputs}
                savedInputs={savedInputs}
                currencyCode={localCurrency}
              />
            </Suspense>
          </Box>
        </Box>
      </CommonContainer>
    </Box>
  );
};

export default ValuationPage;

import { useCallback, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import Icon from '@mdi/react';
import StockChart from '@highcharts/react/Stock';
import {
  mdiClose,
  mdiFullscreen,
  mdiMoonWaningCrescent,
  mdiWhiteBalanceSunny,
} from '@mdi/js';
import type { ChartOptions, HighchartsReactRefObject } from '@highcharts/react/Stock';
import { CHART_MODE_TOOLS, INDICATORS, TOOLBAR_ICONS } from './constants';
import CandlestickIcon from './CandlestickIcon';
import { useTechnicalChartStyles } from './TechnicalChart.styles';
import {
  ChartCandle,
  ChartDisplayMode,
  ChartInteractionMode,
  ChartThemeMode,
  IndicatorName,
} from './types';
import {
  formatPrice,
  formatSignedNumber,
  formatVolume,
} from './chartUtils';

type TechnicalChartContentProps = {
  activeIndicators: Set<IndicatorName>;
  activeInteractionMode: ChartInteractionMode | null;
  chartDisplayMode: ChartDisplayMode;
  chartThemeMode: ChartThemeMode;
  chartTitle: string;
  highchartsOptions: ChartOptions;
  isLoading: boolean;
  isModal?: boolean;
  latestCandle?: ChartCandle;
  ma20: number | null;
  ma50: number | null;
  ma200: number | null;
  percentChange: number;
  priceChange: number;
  showChart: boolean;
  onClearDrawings: () => void;
  onCloseFullscreen: () => void;
  onOpenFullscreen: () => void;
  onResetIndicators: () => void;
  onSelectInteractionMode: (mode: ChartInteractionMode | null) => void;
  onToggleChartMode: (mode: ChartDisplayMode) => void;
  onToggleChartTheme: (mode: ChartThemeMode) => void;
  onToggleIndicator: (indicator: IndicatorName) => void;
};

type ExportableChart = HighchartsReactRefObject['chart'] & {
  getSVG?: () => string | Promise<string>;
};

const TechnicalChartContent = ({
  activeIndicators,
  activeInteractionMode,
  chartDisplayMode,
  chartThemeMode,
  chartTitle,
  highchartsOptions,
  isLoading,
  isModal = false,
  latestCandle,
  ma20,
  ma50,
  ma200,
  percentChange,
  priceChange,
  showChart,
  onClearDrawings,
  onCloseFullscreen,
  onOpenFullscreen,
  onResetIndicators,
  onSelectInteractionMode,
  onToggleChartMode,
  onToggleChartTheme,
  onToggleIndicator,
}: TechnicalChartContentProps) => {
  const styles = useTechnicalChartStyles(chartThemeMode);
  const chartRef = useRef<HighchartsReactRefObject>(null);
  const changeColor =
    priceChange > 0
      ? styles.positiveValue
      : priceChange < 0
        ? styles.negativeValue
        : false;
  const getChart = useCallback(
    () => chartRef.current?.chart as ExportableChart | undefined,
    []
  );

  const handleSnapshot = useCallback(async () => {
    const chart = getChart();
    const svg = await chart?.getSVG?.();

    if (!svg) return;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${chartTitle.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }, [chartTitle, getChart]);

  const handleZoom = useCallback(
    (direction: 'in' | 'out') => {
      const chart = getChart();
      const axis = chart?.xAxis?.[0];
      const extremes = axis?.getExtremes();

      if (!axis || !extremes) return;

      const min = extremes.min ?? extremes.dataMin;
      const max = extremes.max ?? extremes.dataMax;
      const dataMin = extremes.dataMin ?? min;
      const dataMax = extremes.dataMax ?? max;
      const range = max - min;

      if (!Number.isFinite(range) || range <= 0) return;

      const nextRange = direction === 'in' ? range * 0.65 : range * 1.45;
      const center = min + range / 2;
      const nextMin = Math.max(dataMin, center - nextRange / 2);
      const nextMax = Math.min(dataMax, center + nextRange / 2);

      axis.setExtremes(nextMin, nextMax);
    },
    [getChart]
  );

  const handleToolbarAction = useCallback(
    (label: (typeof TOOLBAR_ICONS)[number]['label']) => {
      if (label === 'Drawing tools') {
        onSelectInteractionMode('line');
        return;
      }

      if (label === 'Clear drawing') {
        onClearDrawings();
        return;
      }

      if (label === 'Snapshot') {
        void handleSnapshot();
        return;
      }

      if (label === 'Zoom in') {
        handleZoom('in');
        return;
      }

      if (label === 'Zoom out') {
        handleZoom('out');
        return;
      }

      if (label === 'Text annotation') {
        onSelectInteractionMode('text');
        return;
      }

      if (label === 'Indicators') {
        onResetIndicators();
        return;
      }

      if (label === 'Trend line') {
        onSelectInteractionMode('trendLine');
        return;
      }

      if (label === 'Edit drawing') {
        onSelectInteractionMode('edit');
      }
    },
    [
      handleSnapshot,
      handleZoom,
      onClearDrawings,
      onResetIndicators,
      onSelectInteractionMode,
    ]
  );

  const getToolbarMode = (
    label: (typeof TOOLBAR_ICONS)[number]['label']
  ): ChartInteractionMode | null => {
    if (label === 'Drawing tools') return 'line';
    if (label === 'Text annotation') return 'text';
    if (label === 'Trend line') return 'trendLine';
    if (label === 'Edit drawing') return 'edit';

    return null;
  };

  return (
    <Box sx={isModal ? styles.modalChartCard : styles.card}>
      <Box sx={styles.header}>
        <Box sx={styles.titleRow}>
          <Typography sx={styles.title}>{chartTitle}</Typography>
          {INDICATORS.map((indicator) => (
            <Box
              key={indicator}
              component="button"
              type="button"
              aria-label={`Toggle ${indicator}`}
              title={`Toggle ${indicator}`}
              onClick={() => onToggleIndicator(indicator)}
              sx={[
                styles.chip,
                activeIndicators.has(indicator)
                  ? styles.activeChip
                  : styles.inactiveChip,
              ]}
            >
              {indicator}
            </Box>
          ))}
        </Box>
        <Box sx={styles.headerActions}>
          <Box sx={styles.themeToggle} aria-label="Chart theme">
            <Box
              component="button"
              type="button"
              aria-label="Use light chart theme"
              title="Light chart"
              sx={[
                styles.themeToggleButton,
                chartThemeMode === 'light'
                  ? styles.activeThemeToggleButton
                  : false,
              ]}
              onClick={() => onToggleChartTheme('light')}
            >
              <Icon path={mdiWhiteBalanceSunny} size={0.68} />
            </Box>
            <Box
              component="button"
              type="button"
              aria-label="Use dark chart theme"
              title="Dark chart"
              sx={[
                styles.themeToggleButton,
                chartThemeMode === 'dark'
                  ? styles.activeThemeToggleButton
                  : false,
              ]}
              onClick={() => onToggleChartTheme('dark')}
            >
              <Icon path={mdiMoonWaningCrescent} size={0.68} />
            </Box>
          </Box>
          <Box
            component="button"
            type="button"
            sx={styles.expandButton}
            aria-label={isModal ? 'Close fullscreen chart' : 'Open fullscreen chart'}
            onClick={isModal ? onCloseFullscreen : onOpenFullscreen}
          >
            <Icon path={isModal ? mdiClose : mdiFullscreen} size={0.78} />
          </Box>
        </Box>
      </Box>

      <Box sx={styles.summaryRow}>
        <Typography sx={styles.summaryLabel}>Open</Typography>
        <Typography sx={styles.summaryValue}>
          {formatPrice(latestCandle?.open)}
        </Typography>
        <Typography sx={styles.summaryLabel}>High</Typography>
        <Typography sx={styles.summaryValue}>
          {formatPrice(latestCandle?.high)}
        </Typography>
        <Typography sx={styles.summaryLabel}>Low</Typography>
        <Typography sx={styles.summaryValue}>
          {formatPrice(latestCandle?.low)}
        </Typography>
        <Typography sx={styles.summaryLabel}>Close</Typography>
        <Typography sx={styles.summaryValue}>
          {formatPrice(latestCandle?.close)}
        </Typography>
        <Typography sx={[styles.summaryValue, changeColor]}>
          {formatSignedNumber(priceChange)}
        </Typography>
        <Typography sx={[styles.summaryValue, changeColor]}>
          {formatSignedNumber(percentChange)}%
        </Typography>
        <Typography sx={styles.summaryLabel}>Vol</Typography>
        <Typography sx={styles.summaryValue}>
          {formatVolume(latestCandle?.volume)}
        </Typography>
      </Box>

      <Box sx={styles.toolbarRow}>
        {TOOLBAR_ICONS.slice(0, 2).map((tool) => {
          const toolMode = getToolbarMode(tool.label);

          return (
          <Box
            key={tool.label}
            component="button"
            type="button"
            aria-label={tool.label}
            title={tool.label}
            sx={[
              styles.toolButton,
              toolMode && activeInteractionMode === toolMode
                ? styles.activeToolButton
                : false,
            ]}
            onClick={() => handleToolbarAction(tool.label)}
          >
            <Icon path={tool.icon} size={0.76} />
          </Box>
          );
        })}
        {activeIndicators.has('SMA20') && (
          <Typography sx={[styles.movingAverage, { color: '#4EA3FF' }]}>
            MA20:{formatPrice(ma20)}
          </Typography>
        )}
        {activeIndicators.has('SMA50') && (
          <Typography sx={[styles.movingAverage, { color: '#00DDF2' }]}>
            MA50:{formatPrice(ma50)}
          </Typography>
        )}
        {activeIndicators.has('SMA200') && (
          <Typography sx={[styles.movingAverage, { color: '#FFCF33' }]}>
            MA200:{formatPrice(ma200)}
          </Typography>
        )}
        {CHART_MODE_TOOLS.map((tool) => (
          <Box
            key={tool.label}
            component="button"
            type="button"
            aria-label={tool.label}
            title={tool.label}
            sx={[
              styles.toolButton,
              chartDisplayMode === tool.mode
                ? styles.activeToolButton
                : false,
            ]}
            onClick={() => onToggleChartMode(tool.mode)}
          >
            {tool.mode === 'candlestick' ? (
              <CandlestickIcon />
            ) : (
              <Icon path={tool.icon || ''} size={0.76} />
            )}
          </Box>
        ))}
        {TOOLBAR_ICONS.slice(2).map((tool) => {
          const toolMode = getToolbarMode(tool.label);

          return (
          <Box
            key={tool.label}
            component="button"
            type="button"
            aria-label={tool.label}
            title={tool.label}
            sx={[
              styles.toolButton,
              toolMode && activeInteractionMode === toolMode
                ? styles.activeToolButton
                : false,
            ]}
            onClick={() => handleToolbarAction(tool.label)}
          >
            <Icon path={tool.icon} size={0.76} />
          </Box>
          );
        })}
      </Box>

      <Box sx={styles.chartWrap}>
        {showChart && (
          <StockChart
            ref={chartRef}
            options={highchartsOptions}
            containerProps={{
              style: {
                width: '100%',
                height: '100%',
              },
            }}
          />
        )}
        {!showChart && (
          <Box sx={styles.emptyState}>
            {isLoading ? 'Loading chart data...' : 'No chart data'}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default TechnicalChartContent;

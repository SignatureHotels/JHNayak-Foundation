import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefCallback } from 'react';
import { Box, MenuItem, Select, Typography } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import Icon from '@mdi/react';
import StockChart from '@highcharts/react/Stock';
import {
  mdiClose,
  mdiFullscreen,
  mdiMoonWaningCrescent,
  mdiTrashCanOutline,
  mdiWhiteBalanceSunny,
} from '@mdi/js';
import type { ChartOptions, HighchartsReactRefObject } from '@highcharts/react/Stock';
import { TIME_PERIOD_OPTIONS, TimePeriodValue } from '../../utils/constants';
import { CHART_MODE_TOOLS, INDICATORS, TOOLBAR_ICONS } from './constants';
import CandlestickIcon from './CandlestickIcon';
import { useTechnicalChartStyles } from './TechnicalChart.styles';
import {
  ChartCandle,
  ChartDisplayMode,
  ChartInteractionMode,
  ChartThemeMode,
  DrawingSelection,
  IndicatorName,
  PendingTextAnnotation,
} from './types';
import {
  formatChartDateLabel,
  formatPrice,
  formatSignedNumber,
  formatSignedPercent,
  formatVolume,
} from './chartUtils';

type TechnicalChartContentProps = {
  activeIndicators: Set<IndicatorName>;
  activeInteractionMode: ChartInteractionMode | null;
  chartDisplayMode: ChartDisplayMode;
  chartSeriesKey: string;
  chartThemeMode: ChartThemeMode;
  chartTitle: string;
  highchartsOptions: ChartOptions;
  inViewRef?: RefCallback<Element | null>;
  isLoading: boolean;
  isModal?: boolean;
  latestCandle?: ChartCandle;
  displayVolume?: number | null;
  ma20: number | null;
  ma50: number | null;
  ma200: number | null;
  percentChange: number;
  pendingTextAnnotation: PendingTextAnnotation | null;
  priceChange: number;
  selectedPeriod: TimePeriodValue;
  selectedDrawing: DrawingSelection | null;
  showChart: boolean;
  onClearDrawings: () => void;
  onCloseFullscreen: () => void;
  onOpenFullscreen: () => void;
  onResetIndicators: () => void;
  onSelectInteractionMode: (mode: ChartInteractionMode | null) => void;
  onSubmitTextAnnotation: (text: string) => void;
  onCancelTextAnnotation: () => void;
  onDeleteSelectedDrawing: () => void;
  onCancelDrawingSelection: () => void;
  onPeriodChange: (period: TimePeriodValue) => void;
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
  chartSeriesKey,
  chartThemeMode,
  chartTitle,
  highchartsOptions,
  inViewRef,
  isLoading,
  isModal = false,
  latestCandle,
  displayVolume,
  ma20,
  ma50,
  ma200,
  percentChange,
  pendingTextAnnotation,
  priceChange,
  selectedPeriod,
  selectedDrawing,
  showChart,
  onClearDrawings,
  onCloseFullscreen,
  onOpenFullscreen,
  onResetIndicators,
  onSelectInteractionMode,
  onSubmitTextAnnotation,
  onCancelTextAnnotation,
  onDeleteSelectedDrawing,
  onCancelDrawingSelection,
  onPeriodChange,
  onToggleChartMode,
  onToggleChartTheme,
  onToggleIndicator,
}: TechnicalChartContentProps) => {
  const styles = useTechnicalChartStyles(chartThemeMode);
  const chartRef = useRef<HighchartsReactRefObject>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const [textAnnotationValue, setTextAnnotationValue] = useState('');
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

  useEffect(() => {
    if (!pendingTextAnnotation) {
      setTextAnnotationValue('');
      return;
    }

    setTextAnnotationValue('');
    window.requestAnimationFrame(() => textInputRef.current?.focus());
  }, [pendingTextAnnotation]);

  useEffect(() => {
    const chart = getChart();
    if (chart?.xAxis?.[0]) {
      chart.xAxis[0].setExtremes(undefined, undefined);
    }
  }, [selectedPeriod, getChart]);

  const handleTextAnnotationSubmit = useCallback(() => {
    onSubmitTextAnnotation(textAnnotationValue);
  }, [onSubmitTextAnnotation, textAnnotationValue]);

  const handleTextAnnotationCancel = useCallback(() => {
    setTextAnnotationValue('');
    onCancelTextAnnotation();
  }, [onCancelTextAnnotation]);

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

      if ((label as string) === 'Indicators') {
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

  const selectedPeriodLabel =
    TIME_PERIOD_OPTIONS.find((option) => option.value === selectedPeriod)
      ?.label ?? TIME_PERIOD_OPTIONS[0].label;

  const handlePeriodChange = (event: SelectChangeEvent) => {
    onPeriodChange(event.target.value as TimePeriodValue);
  };

  return (
    <Box ref={inViewRef} sx={isModal ? styles.modalChartCard : styles.card}>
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
          <Box sx={styles.chartPeriodSelectWrapper}>
            <Select
              value={selectedPeriod}
              onChange={handlePeriodChange}
              displayEmpty
              renderValue={() => selectedPeriodLabel}
              sx={styles.chartPeriodSelect}
              MenuProps={{
                PaperProps: {
                  sx: styles.chartPeriodMenu,
                },
              }}
            >
              {TIME_PERIOD_OPTIONS.map((option) => (
                <MenuItem
                  key={option.value}
                  value={option.value}
                  sx={styles.chartPeriodMenuItem}
                >
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </Box>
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
        <Typography sx={styles.summaryLabel}>Date</Typography>
        <Typography sx={styles.summaryValue}>
          {formatChartDateLabel(latestCandle?.date)}
        </Typography>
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
          {formatSignedPercent(percentChange)}%
        </Typography>
        <Typography sx={styles.summaryLabel}>Vol</Typography>
        <Typography sx={styles.summaryValue}>
          {formatVolume(displayVolume ?? latestCandle?.volume)}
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
            key={chartSeriesKey}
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
        {pendingTextAnnotation && (
          <Box
            sx={[
              styles.textAnnotationEditor,
              {
                left: pendingTextAnnotation.position.chartX,
                top: pendingTextAnnotation.position.chartY,
              },
            ]}
            onClick={(event) => event.stopPropagation()}
          >
            <Box
              component="input"
              ref={textInputRef}
              value={textAnnotationValue}
              placeholder="Add note"
              sx={styles.textAnnotationInput}
              onChange={(event) => setTextAnnotationValue(event.target.value)}
              onBlur={handleTextAnnotationSubmit}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleTextAnnotationSubmit();
                }

                if (event.key === 'Escape') {
                  event.preventDefault();
                  handleTextAnnotationCancel();
                }
              }}
            />
          </Box>
        )}
        {selectedDrawing && (
          <Box
            sx={[
              styles.drawingEditPopover,
              {
                left: selectedDrawing.position.chartX,
                top: selectedDrawing.position.chartY,
              },
            ]}
            onClick={(event) => event.stopPropagation()}
          >
            <Typography sx={styles.drawingEditLabel}>
              {selectedDrawing.type === 'line' ? 'Line' : 'Text'}
            </Typography>
            <Box
              component="button"
              type="button"
              aria-label="Delete selected drawing"
              title="Delete"
              sx={styles.drawingEditButton}
              onClick={onDeleteSelectedDrawing}
            >
              <Icon path={mdiTrashCanOutline} size={0.72} />
            </Box>
            <Box
              component="button"
              type="button"
              aria-label="Cancel drawing selection"
              title="Cancel"
              sx={styles.drawingEditButton}
              onClick={onCancelDrawingSelection}
            >
              <Icon path={mdiClose} size={0.72} />
            </Box>
          </Box>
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

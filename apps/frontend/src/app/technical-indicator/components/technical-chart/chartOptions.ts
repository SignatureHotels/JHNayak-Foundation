import type { ChartOptions } from '@highcharts/react/Stock';
import Highcharts from 'highcharts/highstock';
import { themeColors } from '../../../../theme/palette';
import { buildSmaSeries, formatChartTimestampLabel } from './chartUtils';
import type {
  AutoPriceLevel,
  ChartCandle,
  ChartDisplayMode,
  DrawingClickPosition,
  ChartInteractionMode,
  ChartThemeMode,
  DrawingLine,
  DrawingPoint,
  DrawingSelection,
  IndicatorName,
  TextAnnotation,
} from './types';

export type DbIndicatorSeries = {
  sma20?: number[][] | null;
  sma50?: number[][] | null;
  sma200?: number[][] | null;
  rsi?: number[][] | null;
  macdLine?: number[][] | null;
  macdSignal?: number[][] | null;
  macdHistogram?: number[][] | null;
  vwap?: number[][] | null;
  bollingerUpper?: number[][] | null;
  bollingerMiddle?: number[][] | null;
  bollingerLower?: number[][] | null;
};

type BuildTechnicalChartOptionsArgs = {
  activeIndicators: Set<IndicatorName>;
  chartDisplayMode: ChartDisplayMode;
  chartThemeMode: ChartThemeMode;
  drawingLines: DrawingLine[];
  highchartsLineData: number[][];
  highchartsOhlcData: number[][];
  highchartsVolumeData: number[][];
  autoPriceLevels: AutoPriceLevel[];
  activeInteractionMode: ChartInteractionMode | null;
  isIntradayPeriod: boolean;
  latestCandle?: ChartCandle;
  pendingDrawingPoint: DrawingPoint | null;
  priceSeriesName: string;
  selectedDrawing: DrawingSelection | null;
  textAnnotations: TextAnnotation[];
  /** Precomputed indicator series from DB (1M+). Missing series fall back to Highcharts. */
  dbIndicatorSeries?: DbIndicatorSeries | null;
  onDrawingPoint: (
    point: DrawingPoint,
    position?: DrawingClickPosition
  ) => void;
  onSelectDrawing: (selection: DrawingSelection) => void;
};

export const buildTechnicalChartOptions = ({
  activeIndicators,
  chartDisplayMode,
  chartThemeMode,
  drawingLines,
  highchartsLineData,
  highchartsOhlcData,
  highchartsVolumeData,
  autoPriceLevels,
  activeInteractionMode,
  isIntradayPeriod,
  latestCandle,
  pendingDrawingPoint,
  priceSeriesName,
  selectedDrawing,
  textAnnotations,
  dbIndicatorSeries = null,
  onDrawingPoint,
  onSelectDrawing,
}: BuildTechnicalChartOptionsArgs) => {
  const hasDbSeries = (data?: number[][] | null) =>
    Array.isArray(data) && data.length > 0;
  const useDbSma20 =
    activeIndicators.has('SMA20') && hasDbSeries(dbIndicatorSeries?.sma20);
  const useDbSma50 =
    activeIndicators.has('SMA50') && hasDbSeries(dbIndicatorSeries?.sma50);
  const useDbSma200 =
    activeIndicators.has('SMA200') && hasDbSeries(dbIndicatorSeries?.sma200);
  const useDbRsi =
    activeIndicators.has('RSI') && hasDbSeries(dbIndicatorSeries?.rsi);
  const useDbMacd =
    activeIndicators.has('MACD') &&
    hasDbSeries(dbIndicatorSeries?.macdLine);
  const useDbVwap =
    activeIndicators.has('VWAP') && hasDbSeries(dbIndicatorSeries?.vwap);
  const useDbBollinger =
    activeIndicators.has('Bollinger') &&
    hasDbSeries(dbIndicatorSeries?.bollingerMiddle) &&
    hasDbSeries(dbIndicatorSeries?.bollingerUpper) &&
    hasDbSeries(dbIndicatorSeries?.bollingerLower);
  // Prefer explicit line series over Highcharts `type: 'sma'` so tooltip names
  // stay correct when series are inserted/removed (HC updates by index).
  const hcSma20Data =
    !useDbSma20 && activeIndicators.has('SMA20')
      ? buildSmaSeries(highchartsLineData, 20)
      : [];
  const hcSma50Data =
    !useDbSma50 && activeIndicators.has('SMA50')
      ? buildSmaSeries(highchartsLineData, 50)
      : [];
  const hcSma200Data =
    !useDbSma200 && activeIndicators.has('SMA200')
      ? buildSmaSeries(highchartsLineData, 200)
      : [];
  const isLightTheme = chartThemeMode === 'light';
  const chartPalette = {
    background: isLightTheme ? '#F8FAFC' : themeColors.black,
    surface: isLightTheme ? '#FFFFFF' : themeColors.black,
    text: isLightTheme ? '#0F172A' : themeColors.white,
    secondaryText: isLightTheme ? '#334155' : themeColors.textSecondary,
    grid: isLightTheme ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255,255,255,0.11)',
    axis: isLightTheme ? 'rgba(15, 23, 42, 0.18)' : 'rgba(255,255,255,0.1)',
    crosshair: isLightTheme
      ? 'rgba(15, 23, 42, 0.38)'
      : 'rgba(255,255,255,0.36)',
    tooltipBorder: isLightTheme
      ? 'rgba(15, 23, 42, 0.18)'
      : 'rgba(255,255,255,0.16)',
    navigatorMask: isLightTheme
      ? 'rgba(14, 165, 233, 0.12)'
      : 'rgba(79, 195, 247, 0.18)',
    scrollbar: isLightTheme ? '#64748B' : '#465161',
    scrollbarTrack: isLightTheme ? '#E2E8F0' : '#101820',
  };
  const bullishColor = isLightTheme ? '#047857' : '#00D9B2';
  const bearishColor = isLightTheme ? '#B91C1C' : '#FF3D73';
  const volumeBullishColor = isLightTheme
    ? 'rgba(4, 120, 87, 0.46)'
    : 'rgba(8, 153, 129, 0.58)';
  const volumeBearishColor = isLightTheme
    ? 'rgba(185, 28, 28, 0.38)'
    : 'rgba(242, 54, 69, 0.58)';
  const accentBlue = isLightTheme ? '#0369A1' : themeColors.lightBlue;
  const cyanLine = isLightTheme ? '#0E7490' : '#00DDF2';
  const yellowLine = isLightTheme ? '#92400E' : '#FFCF33';
  const purpleLine = isLightTheme ? '#6D28D9' : '#B45CFF';
  const supportColor = isLightTheme ? '#047857' : '#00D9B2';
  const resistanceColor = isLightTheme ? '#B91C1C' : '#FF3D73';
  const aiSupportColor = isLightTheme ? '#0f766e' : '#5eead4';
  const aiResistanceColor = isLightTheme ? '#7f1d1d' : '#ff7b9c';
  const selectedDrawingColor = isLightTheme ? '#7C2D12' : '#FFCF33';
  const candlePointRange = isIntradayPeriod
    ? 60 * 1000
    : 24 * 60 * 60 * 1000;
  const chartDateFormat = '%b %d, %Y';
  const priceDecimals =
    latestCandle?.close !== undefined && latestCandle.close < 1 ? 5 : 2;
  const volumeSeriesData = highchartsVolumeData.map(
    ([timestamp, volume], index) => {
      const candle = highchartsOhlcData[index];
      const isBullish = candle ? candle[4] >= candle[1] : true;

      return {
        x: timestamp,
        y: volume,
        color: isBullish ? volumeBullishColor : volumeBearishColor,
      };
    }
  );
  const showVolumePane = activeIndicators.has('Volume');
  const showOscillatorPane =
    activeIndicators.has('RSI') || activeIndicators.has('MACD');
  const priceAxisHeight =
    showVolumePane && showOscillatorPane
      ? '62%'
      : showVolumePane || showOscillatorPane
        ? '78%'
        : '100%';
  const volumeAxisIndex = showVolumePane ? 1 : 0;
  const oscillatorAxisIndex = showVolumePane ? 2 : 1;
  const yAxis = [
    {
      height: priceAxisHeight,
      resize: {
        enabled: true,
      },
      gridLineColor: chartPalette.grid,
      lineColor: chartPalette.axis,
      crosshair: {
        width: 1,
        color: chartPalette.crosshair,
        dashStyle: 'Dash',
        snap: false,
        zIndex: 5,
      },
      labels: {
        // Sit just outside the plot (marginRight reserves the lane).
        align: 'left',
        x: 4,
        reserveSpace: false,
        style: {
          color: chartPalette.secondaryText,
          fontSize: '12px',
        },
      },
      title: {
        text: undefined,
      },
      plotLines: autoPriceLevels.map((level) => {
        const isAiLevel = level.source === 'ai';
        const color = isAiLevel
          ? level.type === 'resistance'
            ? aiResistanceColor
            : aiSupportColor
          : level.type === 'resistance'
            ? resistanceColor
            : supportColor;
        const label = level.type === 'resistance' ? 'Resistance' : 'Support';

        return {
          value: level.price,
          color,
          width: 1.4,
          dashStyle: 'ShortDash',
          zIndex: 4,
          label: {
            text: `${label} ${level.price.toFixed(level.price < 1 ? 5 : 2)}`,
            align: level.type === 'resistance' ? 'left' : 'right',
            x: level.type === 'resistance' ? 8 : -8,
            y: -6,
            style: {
              color,
              fontSize: '12px',
              fontWeight: '700',
              textOutline: 'none',
            },
          },
        };
      }),
    },
    ...(showVolumePane
      ? [
        {
          top: showOscillatorPane ? '64%' : '81%',
          height: showOscillatorPane ? '12%' : '17%',
          offset: 0,
          gridLineWidth: 0,
          labels: {
            enabled: false,
          },
          title: {
            text: undefined,
          },
        },
      ]
      : []),
    ...(showOscillatorPane
      ? [
        {
          top: showVolumePane ? '79%' : '81%',
          height: showVolumePane ? '19%' : '17%',
          offset: 0,
          gridLineColor: chartPalette.grid,
          crosshair: {
            width: 1,
            color: chartPalette.crosshair,
            dashStyle: 'Dash',
            snap: false,
            zIndex: 5,
          },
          labels: {
            align: 'left',
            x: 4,
            reserveSpace: false,
            style: {
              color: chartPalette.secondaryText,
              fontSize: '12px',
            },
          },
          title: {
            text: undefined,
          },
        },
      ]
      : []),
  ];

  return {
    chart: {
      animation: false,
      backgroundColor: chartPalette.background,
      spacing: [8, 8, 6, 8],
      // Narrow lane for y-axis labels outside the plot (no extra dead space).
      marginRight: 36,
      style: {
        fontFamily: 'Golos Text, sans-serif',
      },
      events: {
        click(event: Highcharts.PointerEventObject) {
          if (
            activeInteractionMode !== 'line' &&
            activeInteractionMode !== 'trendLine' &&
            activeInteractionMode !== 'text'
          ) {
            return;
          }

          const pointerEvent = event as Highcharts.PointerEventObject & {
            xAxis?: Array<{ value?: number }>;
            yAxis?: Array<{ value?: number }>;
          };

          const xAxisValue = pointerEvent.xAxis?.[0]?.value;
          const yAxisValue = pointerEvent.yAxis?.[0]?.value;

          if (
            typeof xAxisValue !== 'number' ||
            typeof yAxisValue !== 'number'
          ) {
            return;
          }

          onDrawingPoint([xAxisValue, yAxisValue], {
            chartX: pointerEvent.chartX,
            chartY: pointerEvent.chartY,
          });
        },
      },
    },
    time: {
      useUTC: false,
    },
    title: {
      text: undefined,
    },
    credits: {
      enabled: false,
    },
    exporting: {
      enabled: false,
    },
    navigation: {
      buttonOptions: {
        enabled: false,
      },
    },
    legend: {
      enabled: false,
    },
    rangeSelector: {
      enabled: false,
    },
    navigator: {
      enabled: true,
      height: 34,
      margin: 8,
      maskFill: chartPalette.navigatorMask,
      outlineColor: chartPalette.axis,
      handles: {
        backgroundColor: chartPalette.secondaryText,
        borderColor: chartPalette.secondaryText,
      },
      series: {
        color: isLightTheme ? 'rgba(3, 105, 161, 0.24)' : accentBlue,
        lineColor: accentBlue,
      },
      xAxis: {
        labels: {
          ...(isIntradayPeriod ? { format: '{value:%H:%M}' } : {}),
          style: {
            color: chartPalette.secondaryText,
          },
        },
      },
    },
    scrollbar: {
      enabled: true,
      barBackgroundColor: chartPalette.scrollbar,
      barBorderColor: chartPalette.scrollbar,
      buttonBackgroundColor: chartPalette.axis,
      buttonBorderColor: chartPalette.axis,
      rifleColor: chartPalette.secondaryText,
      trackBackgroundColor: chartPalette.scrollbarTrack,
      trackBorderColor: chartPalette.axis,
    },
    xAxis: {
      type: 'datetime',
      ordinal: !isIntradayPeriod,
      gridLineWidth: 1,
      gridLineColor: chartPalette.grid,
      lineColor: chartPalette.axis,
      tickColor: chartPalette.axis,
      crosshair: {
        width: 1,
        color: chartPalette.crosshair,
        dashStyle: 'Dash',
        snap: true,
        zIndex: 5,
        label: {
          enabled: false,
        },
      },
      labels: {
        format: isIntradayPeriod ? '{value:%H:%M}' : '{value:%e %b}',
        style: {
          color: chartPalette.secondaryText,
          fontSize: '12px',
        },
      },
    },
    yAxis,
    tooltip: {
      split: true,
      shared: true,
      crosshairs: true,
      headerFormat: '',
      backgroundColor: chartPalette.surface,
      borderColor: chartPalette.tooltipBorder,
      style: {
        color: chartPalette.text,
      },
      xDateFormat: chartDateFormat,
    },
    plotOptions: {
      series: {
        animation: false,
        dataGrouping: {
          enabled: false,
        },
        states: {
          inactive: {
            opacity: 1,
          },
        },
      },
      candlestick: {
        color: bearishColor,
        upColor: bullishColor,
        lineColor: bearishColor,
        upLineColor: bullishColor,
        lineWidth: 1.2,
        maxPointWidth: isIntradayPeriod ? 7 : 9,
        minPointLength: 2,
        pointRange: candlePointRange,
        pointPadding: isIntradayPeriod ? 0.35 : 0.18,
        groupPadding: isIntradayPeriod ? 0.24 : 0.08,
      },
      column: {
        borderWidth: 0,
        maxPointWidth: isIntradayPeriod ? 7 : 8,
        pointRange: candlePointRange,
        pointPadding: 0.02,
        groupPadding: 0.05,
      },
    },
    series: [
      {
        type: chartDisplayMode,
        id: 'price',
        name: priceSeriesName,
        data:
          chartDisplayMode === 'candlestick'
            ? highchartsOhlcData
            : highchartsLineData,
        yAxis: 0,
        color: chartDisplayMode === 'line' ? accentBlue : undefined,
        lineWidth: chartDisplayMode === 'line' ? 1.8 : undefined,
        tooltip: {
          pointFormatter() {
            // Use local calendar formatting so tooltip matches axis labels
            // (chart.time.useUTC = false). Highcharts.dateFormat defaults to UTC.
            const date = formatChartTimestampLabel(this.x as number);

            if (chartDisplayMode === 'candlestick') {
              const ohlcPoint = this as Highcharts.Point & {
                open: number;
                high: number;
                low: number;
                close: number;
              };

              return (
                `<span style="font-weight:600">${this.series.name} ${date}</span><br/>` +
                `Open: <b>${ohlcPoint.open.toFixed(priceDecimals)}</b><br/>` +
                `High: <b>${ohlcPoint.high.toFixed(priceDecimals)}</b><br/>` +
                `Low: <b>${ohlcPoint.low.toFixed(priceDecimals)}</b><br/>` +
                `Close: <b>${ohlcPoint.close.toFixed(priceDecimals)}</b>`
              );
            }

            return (
              `<span style="font-weight:600">${this.series.name} ${date}</span><br/>` +
              `Price: <b>${(this.y as number).toFixed(priceDecimals)}</b>`
            );
          },
        },
      },
      ...(activeIndicators.has('Volume') || activeIndicators.has('VWAP')
        ? [
          {
            type: 'column',
            id: 'volume',
            name: 'Volume',
            data: volumeSeriesData,
            yAxis: volumeAxisIndex,
            visible: activeIndicators.has('Volume'),
          },
        ]
        : []),
      ...(useDbSma20
        ? [
          {
            type: 'line',
            id: 'sma20-db',
            name: 'SMA20',
            data: dbIndicatorSeries?.sma20,
            color: accentBlue,
            lineWidth: 1.5,
            yAxis: 0,
            findNearestPointBy: 'x',
            marker: {
              enabled: true,
              radius: 2,
              symbol: 'circle',
            },
            tooltip: {
              pointFormatter(this: Highcharts.Point) {
                return `SMA20: <b>${(this.y as number).toFixed(priceDecimals)}</b>`;
              },
            },
          },
        ]
        : hcSma20Data.length > 0
          ? [
            {
              type: 'line',
              id: 'sma20-hc',
              name: 'SMA20',
              data: hcSma20Data,
              color: accentBlue,
              lineWidth: 1.5,
              yAxis: 0,
              findNearestPointBy: 'x',
              marker: {
                enabled: true,
                radius: 2,
                symbol: 'circle',
              },
              tooltip: {
                pointFormatter(this: Highcharts.Point) {
                  return `SMA20: <b>${(this.y as number).toFixed(priceDecimals)}</b>`;
                },
              },
            },
          ]
          : []),
      ...(useDbSma50
        ? [
          {
            type: 'line',
            id: 'sma50-db',
            name: 'SMA50',
            data: dbIndicatorSeries?.sma50,
            color: cyanLine,
            lineWidth: 1.4,
            yAxis: 0,
            findNearestPointBy: 'x',
            marker: {
              enabled: true,
              radius: 2,
              symbol: 'circle',
            },
            tooltip: {
              pointFormatter(this: Highcharts.Point) {
                return `SMA50: <b>${(this.y as number).toFixed(priceDecimals)}</b>`;
              },
            },
          },
        ]
        : hcSma50Data.length > 0
          ? [
            {
              type: 'line',
              id: 'sma50-hc',
              name: 'SMA50',
              data: hcSma50Data,
              color: cyanLine,
              lineWidth: 1.4,
              yAxis: 0,
              findNearestPointBy: 'x',
              marker: {
                enabled: true,
                radius: 2,
                symbol: 'circle',
              },
              tooltip: {
                pointFormatter(this: Highcharts.Point) {
                  return `SMA50: <b>${(this.y as number).toFixed(priceDecimals)}</b>`;
                },
              },
            },
          ]
          : []),
      ...(useDbSma200
        ? [
          {
            type: 'line',
            id: 'sma200-db',
            name: 'SMA200',
            data: dbIndicatorSeries?.sma200,
            color: yellowLine,
            lineWidth: 1.4,
            yAxis: 0,
            findNearestPointBy: 'x',
            marker: {
              enabled: true,
              radius: 2,
              symbol: 'circle',
            },
            tooltip: {
              pointFormatter(this: Highcharts.Point) {
                return `SMA200: <b>${(this.y as number).toFixed(priceDecimals)}</b>`;
              },
            },
          },
        ]
        : hcSma200Data.length > 0
          ? [
            {
              type: 'line',
              id: 'sma200-hc',
              name: 'SMA200',
              data: hcSma200Data,
              color: yellowLine,
              lineWidth: 1.4,
              yAxis: 0,
              findNearestPointBy: 'x',
              marker: {
                enabled: true,
                radius: 2,
                symbol: 'circle',
              },
              tooltip: {
                pointFormatter(this: Highcharts.Point) {
                  return `SMA200: <b>${(this.y as number).toFixed(priceDecimals)}</b>`;
                },
              },
            },
          ]
          : []),
      ...(useDbBollinger
        ? [
          {
            type: 'line',
            id: 'bb-upper-db',
            name: 'BB Upper',
            data: dbIndicatorSeries?.bollingerUpper,
            color: bullishColor,
            lineWidth: 1,
            yAxis: 0,
            findNearestPointBy: 'x',
            marker: { enabled: false },
            tooltip: {
              pointFormatter(this: Highcharts.Point) {
                return `BB Upper: <b>${(this.y as number).toFixed(priceDecimals)}</b>`;
              },
            },
          },
          {
            type: 'line',
            id: 'bb-middle-db',
            name: 'BB Middle',
            data: dbIndicatorSeries?.bollingerMiddle,
            color: bullishColor,
            lineWidth: 1,
            dashStyle: 'ShortDash',
            yAxis: 0,
            findNearestPointBy: 'x',
            marker: { enabled: false },
            tooltip: {
              pointFormatter(this: Highcharts.Point) {
                return `BB Middle: <b>${(this.y as number).toFixed(priceDecimals)}</b>`;
              },
            },
          },
          {
            type: 'line',
            id: 'bb-lower-db',
            name: 'BB Lower',
            data: dbIndicatorSeries?.bollingerLower,
            color: bullishColor,
            lineWidth: 1,
            yAxis: 0,
            findNearestPointBy: 'x',
            marker: { enabled: false },
            tooltip: {
              pointFormatter(this: Highcharts.Point) {
                return `BB Lower: <b>${(this.y as number).toFixed(priceDecimals)}</b>`;
              },
            },
          },
        ]
        : activeIndicators.has('Bollinger')
          ? [
            {
              type: 'bb',
              id: 'bollinger-hc',
              linkedTo: 'price',
              name: 'Bollinger',
              params: { period: 20 },
              color: bullishColor,
              lineWidth: 1,
              marker: {
                enabled: false,
                states: {
                  hover: {
                    enabled: true,
                    radius: 3,
                  },
                },
              },
              topLine: {
                styles: {
                  lineColor: bullishColor,
                  lineWidth: 1,
                },
              },
              bottomLine: {
                styles: {
                  lineColor: bullishColor,
                  lineWidth: 1,
                },
              },
              yAxis: 0,
              tooltip: {
                pointFormatter(this: Highcharts.Point) {
                  const point = this as Highcharts.Point & {
                    top?: number;
                    middle?: number;
                    bottom?: number;
                    // Highcharts BB may expose bands via different props
                    [key: string]: unknown;
                  };
                  const top = Number(point.top ?? point.high);
                  const middle = Number(point.middle ?? point.y);
                  const bottom = Number(point.bottom ?? point.low);
                  const parts = ['Bollinger'];
                  if (Number.isFinite(top)) {
                    parts.push(`Top: <b>${top.toFixed(priceDecimals)}</b>`);
                  }
                  if (Number.isFinite(middle)) {
                    parts.push(`Middle: <b>${middle.toFixed(priceDecimals)}</b>`);
                  }
                  if (Number.isFinite(bottom)) {
                    parts.push(`Bottom: <b>${bottom.toFixed(priceDecimals)}</b>`);
                  }
                  return parts.join('<br/>');
                },
              },
            },
          ]
          : []),
      ...(useDbVwap
        ? [
          {
            type: 'line',
            id: 'vwap-db',
            name: 'VWAP',
            data: dbIndicatorSeries?.vwap,
            color: yellowLine,
            lineWidth: 1.4,
            yAxis: 0,
            findNearestPointBy: 'x',
            marker: {
              enabled: true,
              radius: 2,
              symbol: 'circle',
            },
            tooltip: {
              pointFormatter(this: Highcharts.Point) {
                return `VWAP: <b>${(this.y as number).toFixed(priceDecimals)}</b>`;
              },
            },
          },
        ]
        : activeIndicators.has('VWAP')
          ? [
            {
              type: 'vwap',
              id: 'vwap-hc',
              linkedTo: 'price',
              volumeSeriesID: 'volume',
              name: 'VWAP',
              color: yellowLine,
              lineWidth: 1.4,
              yAxis: 0,
              marker: {
                enabled: true,
                radius: 2,
                symbol: 'circle',
              },
              tooltip: {
                pointFormatter(this: Highcharts.Point) {
                  return `VWAP: <b>${(this.y as number).toFixed(priceDecimals)}</b>`;
                },
              },
            },
          ]
          : []),
      ...(useDbRsi
        ? [
          {
            type: 'line',
            id: 'rsi-db',
            name: 'RSI',
            data: dbIndicatorSeries?.rsi,
            yAxis: oscillatorAxisIndex,
            color: cyanLine,
            lineWidth: 1.2,
            findNearestPointBy: 'x',
            marker: {
              enabled: true,
              radius: 2,
              symbol: 'circle',
            },
            tooltip: {
              pointFormatter(this: Highcharts.Point) {
                return `RSI: <b>${(this.y as number).toFixed(2)}</b>`;
              },
            },
          },
        ]
        : activeIndicators.has('RSI')
          ? [
            {
              type: 'rsi',
              id: 'rsi-hc',
              linkedTo: 'price',
              name: 'RSI',
              yAxis: oscillatorAxisIndex,
              color: cyanLine,
              lineWidth: 1.2,
              marker: {
                enabled: true,
                radius: 2,
                symbol: 'circle',
              },
              tooltip: {
                pointFormatter(this: Highcharts.Point) {
                  return `RSI: <b>${(this.y as number).toFixed(2)}</b>`;
                },
              },
            },
          ]
          : []),
      ...(useDbMacd
        ? [
          {
            type: 'line',
            id: 'macd-line-db',
            name: 'MACD',
            data: dbIndicatorSeries?.macdLine,
            yAxis: oscillatorAxisIndex,
            color: purpleLine,
            lineWidth: 1.2,
            findNearestPointBy: 'x',
            marker: {
              enabled: true,
              radius: 2,
              symbol: 'circle',
            },
            tooltip: {
              pointFormatter(this: Highcharts.Point) {
                return `MACD: <b>${(this.y as number).toFixed(4)}</b>`;
              },
            },
          },
          ...(hasDbSeries(dbIndicatorSeries?.macdSignal)
            ? [
              {
                type: 'line',
                id: 'macd-signal-db',
                name: 'MACD Signal',
                data: dbIndicatorSeries?.macdSignal,
                yAxis: oscillatorAxisIndex,
                color: isLightTheme ? '#2563EB' : '#8CB6FF',
                lineWidth: 1.2,
                findNearestPointBy: 'x',
                marker: { enabled: false },
                tooltip: {
                  pointFormatter(this: Highcharts.Point) {
                    return `Signal: <b>${(this.y as number).toFixed(4)}</b>`;
                  },
                },
              },
            ]
            : []),
          ...(hasDbSeries(dbIndicatorSeries?.macdHistogram)
            ? [
              {
                type: 'column',
                id: 'macd-hist-db',
                name: 'MACD Hist',
                data: dbIndicatorSeries?.macdHistogram,
                yAxis: oscillatorAxisIndex,
                color: purpleLine,
                findNearestPointBy: 'x',
                tooltip: {
                  pointFormatter(this: Highcharts.Point) {
                    return `Hist: <b>${(this.y as number).toFixed(4)}</b>`;
                  },
                },
              },
            ]
            : []),
        ]
        : activeIndicators.has('MACD')
          ? [
            {
              type: 'macd',
              id: 'macd-hc',
              linkedTo: 'price',
              name: 'MACD',
              yAxis: oscillatorAxisIndex,
              color: purpleLine,
              lineWidth: 1.2,
              marker: {
                enabled: true,
                radius: 2,
                symbol: 'circle',
              },
              signalLine: {
                styles: {
                  lineColor: isLightTheme ? '#2563EB' : '#8CB6FF',
                  lineWidth: 1.2,
                },
              },
              macdLine: {
                styles: {
                  lineColor: purpleLine,
                  lineWidth: 1.2,
                },
              },
              tooltip: {
                pointFormatter(this: Highcharts.Point) {
                  const point = this as Highcharts.Point & {
                    MACD?: number;
                    signal?: number;
                    yBottom?: number;
                  };
                  const macd = Number(point.MACD ?? point.y);
                  const signal = Number(point.signal);
                  const hist = Number(point.yBottom);
                  const parts = [
                    `MACD: <b>${Number.isFinite(macd) ? macd.toFixed(4) : '--'}</b>`,
                  ];
                  if (Number.isFinite(signal)) {
                    parts.push(`Signal: <b>${signal.toFixed(4)}</b>`);
                  }
                  if (Number.isFinite(hist)) {
                    parts.push(`Hist: <b>${hist.toFixed(4)}</b>`);
                  }
                  return parts.join('<br/>');
                },
              },
            },
          ]
          : []),
      ...drawingLines.map((line, index) => ({
        type: 'line',
        name: `Drawing ${index + 1}`,
        data: line,
        yAxis: 0,
        color:
          selectedDrawing?.type === 'line' && selectedDrawing.index === index
            ? selectedDrawingColor
            : accentBlue,
        lineWidth:
          selectedDrawing?.type === 'line' && selectedDrawing.index === index
            ? 3
            : 2,
        cursor: activeInteractionMode === 'edit' ? 'pointer' : undefined,
        enableMouseTracking: activeInteractionMode === 'edit',
        events: {
          click(event: Highcharts.PointerEventObject) {
            if (activeInteractionMode === 'edit') {
              onSelectDrawing({
                type: 'line',
                index,
                position: {
                  chartX: event.chartX,
                  chartY: event.chartY,
                },
              });
            }
          },
        },
        marker: {
          enabled: true,
          radius: 3,
          symbol: 'circle',
        },
      })),
      ...textAnnotations.map((annotation) => ({
        type: 'scatter',
        name: annotation.text,
        data: [annotation.point],
        yAxis: 0,
        color:
          selectedDrawing?.type === 'text' && selectedDrawing.id === annotation.id
            ? selectedDrawingColor
            : accentBlue,
        cursor: activeInteractionMode === 'edit' ? 'pointer' : undefined,
        enableMouseTracking: activeInteractionMode === 'edit',
        marker: {
          enabled: true,
          radius:
            selectedDrawing?.type === 'text' &&
              selectedDrawing.id === annotation.id
              ? 5
              : 3,
          symbol: 'circle',
        },
        dataLabels: {
          enabled: true,
          allowOverlap: true,
          crop: false,
          overflow: 'allow',
          formatter() {
            return annotation.text;
          },
          align: 'left',
          x: 8,
          y: -8,
          borderRadius: 3,
          padding: 4,
          backgroundColor: isLightTheme
            ? 'rgba(248, 250, 252, 0.94)'
            : 'rgba(10, 15, 21, 0.86)',
          borderColor: isLightTheme
            ? 'rgba(2, 132, 199, 0.5)'
            : 'rgba(79, 195, 247, 0.6)',
          borderWidth: 1,
          style: {
            color:
              selectedDrawing?.type === 'text' &&
                selectedDrawing.id === annotation.id
                ? selectedDrawingColor
                : chartPalette.text,
            fontSize: '11px',
            fontWeight: '600',
            textOutline: 'none',
          },
        },
        point: {
          events: {
            click(event: Highcharts.PointerEventObject) {
              if (activeInteractionMode === 'edit') {
                onSelectDrawing({
                  type: 'text',
                  id: annotation.id,
                  position: {
                    chartX: event.chartX,
                    chartY: event.chartY,
                  },
                });
              }
            },
          },
        },
      })),
      ...(pendingDrawingPoint
        ? [
          {
            type: 'scatter',
            name: 'Drawing start',
            data: [pendingDrawingPoint],
            yAxis: 0,
            color: accentBlue,
            enableMouseTracking: false,
            marker: {
              enabled: true,
              radius: 4,
              symbol: 'circle',
            },
          },
        ]
        : []),
    ],
  } as ChartOptions;
};

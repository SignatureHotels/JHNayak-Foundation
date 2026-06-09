import type { ChartOptions } from '@highcharts/react/Stock';
import { themeColors } from '../../../../theme/palette';
import {
  ChartCandle,
  ChartDisplayMode,
  ChartInteractionMode,
  ChartThemeMode,
  DrawingLine,
  DrawingPoint,
  IndicatorName,
  TextAnnotation,
} from './types';

type BuildTechnicalChartOptionsArgs = {
  activeIndicators: Set<IndicatorName>;
  chartDisplayMode: ChartDisplayMode;
  chartThemeMode: ChartThemeMode;
  drawingLines: DrawingLine[];
  highchartsLineData: number[][];
  highchartsOhlcData: number[][];
  highchartsVolumeData: number[][];
  activeInteractionMode: ChartInteractionMode | null;
  isIntradayPeriod: boolean;
  latestCandle?: ChartCandle;
  pendingDrawingPoint: DrawingPoint | null;
  priceSeriesName: string;
  textAnnotations: TextAnnotation[];
  onDrawingPoint: (point: DrawingPoint) => void;
  onRemoveDrawingLine: (index: number) => void;
  onRemoveTextAnnotation: (id: string) => void;
};

export const buildTechnicalChartOptions = ({
  activeIndicators,
  chartDisplayMode,
  chartThemeMode,
  drawingLines,
  highchartsLineData,
  highchartsOhlcData,
  highchartsVolumeData,
  activeInteractionMode,
  isIntradayPeriod,
  latestCandle,
  pendingDrawingPoint,
  priceSeriesName,
  textAnnotations,
  onDrawingPoint,
  onRemoveDrawingLine,
  onRemoveTextAnnotation,
}: BuildTechnicalChartOptionsArgs) => {
  const isLightTheme = chartThemeMode === 'light';
  const chartPalette = {
    background: isLightTheme ? '#EEF3F7' : themeColors.black,
    surface: isLightTheme ? '#F8FAFC' : themeColors.black,
    text: isLightTheme ? '#111827' : themeColors.white,
    secondaryText: isLightTheme ? '#4B5563' : themeColors.textSecondary,
    grid: isLightTheme ? 'rgba(30, 41, 59, 0.16)' : 'rgba(255,255,255,0.11)',
    axis: isLightTheme ? 'rgba(30, 41, 59, 0.22)' : 'rgba(255,255,255,0.1)',
    crosshair: isLightTheme
      ? 'rgba(30, 41, 59, 0.45)'
      : 'rgba(255,255,255,0.36)',
    tooltipBorder: isLightTheme
      ? 'rgba(30, 41, 59, 0.26)'
      : 'rgba(255,255,255,0.16)',
    navigatorMask: isLightTheme
      ? 'rgba(2, 132, 199, 0.2)'
      : 'rgba(79, 195, 247, 0.18)',
    scrollbar: isLightTheme ? '#93A4B7' : '#465161',
    scrollbarTrack: isLightTheme ? '#D6DEE8' : '#101820',
  };
  const bullishColor = isLightTheme ? '#059669' : '#00D9B2';
  const bearishColor = isLightTheme ? '#DC2626' : '#FF3D73';
  const volumeBullishColor = isLightTheme
    ? 'rgba(5, 150, 105, 0.5)'
    : 'rgba(8, 153, 129, 0.58)';
  const volumeBearishColor = isLightTheme
    ? 'rgba(220, 38, 38, 0.42)'
    : 'rgba(242, 54, 69, 0.58)';
  const accentBlue = isLightTheme ? '#0284C7' : themeColors.lightBlue;
  const cyanLine = isLightTheme ? '#0891B2' : '#00DDF2';
  const yellowLine = isLightTheme ? '#B7791F' : '#FFCF33';
  const purpleLine = isLightTheme ? '#7C3AED' : '#B45CFF';
  const candlePointRange = isIntradayPeriod ? 60 * 1000 : 24 * 60 * 60 * 1000;
  const volumeSeriesData = highchartsVolumeData.map(([timestamp, volume], index) => {
    const candle = highchartsOhlcData[index];
    const isBullish = candle ? candle[4] >= candle[1] : true;

    return {
      x: timestamp,
      y: volume,
      color: isBullish ? volumeBullishColor : volumeBearishColor,
    };
  });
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
        align: 'right',
        x: -4,
        style: {
          color: chartPalette.secondaryText,
          fontSize: '12px',
        },
      },
      title: {
        text: undefined,
      },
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
              align: 'right',
              x: -4,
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
      style: {
        fontFamily: 'Golos Text, sans-serif',
      },
      events: {
        click(event) {
          if (
            activeInteractionMode !== 'line' &&
            activeInteractionMode !== 'trendLine' &&
            activeInteractionMode !== 'text'
          ) {
            return;
          }

          const xAxisValue = event.xAxis?.[0]?.value;
          const yAxisValue = event.yAxis?.[0]?.value;

          if (
            typeof xAxisValue !== 'number' ||
            typeof yAxisValue !== 'number'
          ) {
            return;
          }

          onDrawingPoint([xAxisValue, yAxisValue]);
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
        color: accentBlue,
        lineColor: accentBlue,
      },
      xAxis: {
        labels: {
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
        snap: false,
        zIndex: 5,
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
      backgroundColor: chartPalette.surface,
      borderColor: chartPalette.tooltipBorder,
      style: {
        color: chartPalette.text,
      },
      xDateFormat: isIntradayPeriod ? '%H:%M' : '%b %d, %Y',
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
          valueDecimals:
            latestCandle?.close !== undefined && latestCandle.close < 1 ? 5 : 2,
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
      ...(activeIndicators.has('SMA20')
        ? [
            {
              type: 'sma',
              linkedTo: 'price',
              name: 'SMA20',
              params: { period: 20 },
              color: accentBlue,
              lineWidth: 1.5,
              yAxis: 0,
              marker: {
                enabled: true,
                radius: 2,
                symbol: 'circle',
              },
            },
          ]
        : []),
      ...(activeIndicators.has('SMA50')
        ? [
            {
              type: 'sma',
              linkedTo: 'price',
              name: 'SMA50',
              params: { period: 50 },
              color: cyanLine,
              lineWidth: 1.4,
              yAxis: 0,
              marker: {
                enabled: true,
                radius: 2,
                symbol: 'circle',
              },
            },
          ]
        : []),
      ...(activeIndicators.has('SMA200')
        ? [
            {
              type: 'sma',
              linkedTo: 'price',
              name: 'SMA200',
              params: { period: 200 },
              color: yellowLine,
              lineWidth: 1.4,
              yAxis: 0,
              marker: {
                enabled: true,
                radius: 2,
                symbol: 'circle',
              },
            },
          ]
        : []),
      ...(activeIndicators.has('Bollinger')
        ? [
            {
              type: 'bb',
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
            },
          ]
        : []),
      ...(activeIndicators.has('VWAP')
        ? [
            {
              type: 'vwap',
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
            },
          ]
        : []),
      ...(activeIndicators.has('RSI')
        ? [
            {
              type: 'rsi',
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
            },
          ]
        : []),
      ...(activeIndicators.has('MACD')
        ? [
            {
              type: 'macd',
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
            },
          ]
        : []),
      ...drawingLines.map((line, index) => ({
        type: 'line',
        name: `Drawing ${index + 1}`,
        data: line,
        yAxis: 0,
        color: accentBlue,
        lineWidth: 2,
        cursor: activeInteractionMode === 'edit' ? 'pointer' : undefined,
        enableMouseTracking: activeInteractionMode === 'edit',
        events: {
          click() {
            if (activeInteractionMode === 'edit') {
              onRemoveDrawingLine(index);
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
        color: accentBlue,
        cursor: activeInteractionMode === 'edit' ? 'pointer' : undefined,
        enableMouseTracking: activeInteractionMode === 'edit',
        marker: {
          enabled: true,
          radius: 3,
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
            color: chartPalette.text,
            fontSize: '11px',
            fontWeight: '600',
            textOutline: 'none',
          },
        },
        point: {
          events: {
            click() {
              if (activeInteractionMode === 'edit') {
                onRemoveTextAnnotation(annotation.id);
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

import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { useMemo } from 'react';
import { PortfolioChartDataPoint } from '../../utils/types';
import { Box, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { usePortfolioValueChartStyles } from './PortfolioValue.styles';
import { usePortfolioBenchmarkDrawdownValueTrend } from '../../../../api-hooks/portfolio/usePortfolioBenchmarkDrawdownValueTrend';
// import { usePortfolioStocksEvents } from '../../../../api-hooks/portfolio/usePortfolioStocksEvents';
import { transformTo90DaysChartData } from '../../utils/transformBenchmarkData';
import { LoadingFallbackComponents } from '../../../../components';
import { themeColors } from '../../../../theme/palette';
import { formatCurrencyCompact } from '../../../../utils';

// Default ECharts palette colors to ensure consistency
const BENCHMARK_COLORS = [
  '#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc'
];

import { useUserBenchmarkDrawdownValueTrend } from '../../../../api-hooks/portfolio/useUserPortfolioData';

interface PortfolioValueChartProps {
  showBenchmark: boolean;
  showDrawdown: boolean;
  viewMode?: 'market' | 'portfolio';
  portfolioId?: number;
  activeCountry?: string;
}

const PortfolioValueChart = ({
  showBenchmark,
  showDrawdown,
  viewMode = 'market',
  portfolioId = 0,
  activeCountry,
}: PortfolioValueChartProps) => {
  const styles = usePortfolioValueChartStyles();

  // Extract style values to prevent unnecessary re-renders
  const portfolioStrokeColor = styles.portfolioStrokeColor;
  const eventFill = styles.eventFill;
  // const chartHeight = styles.chartHeight;

  // Fetch real data from API using API types directly
  const portfolioTrendQuery = usePortfolioBenchmarkDrawdownValueTrend(portfolioId, 90, { enabled: viewMode === 'portfolio' });
  const userTrendQuery = useUserBenchmarkDrawdownValueTrend(activeCountry, 90, { enabled: viewMode === 'market' });

  const {
    data: apiData,
    isLoading: isLoadingTrend,
    error: errorTrend,
  } = viewMode === 'portfolio' ? portfolioTrendQuery : userTrendQuery;

  /* const {
    data: eventsData,
    isLoading: isLoadingEvents,
    error: errorEvents,
  } = usePortfolioStocksEvents(1); */

  const isLoading = isLoadingTrend /* || isLoadingEvents */;
  const error = errorTrend /* || errorEvents */;

  // Transform API data to chart format
  const chartData = useMemo<PortfolioChartDataPoint[]>(() => {
    if (!apiData || !Array.isArray(apiData) || apiData.length === 0) {
      return [];
    }
    return transformTo90DaysChartData(apiData, /* eventsData */ undefined);
  }, [apiData /*, eventsData */]);

  // Extract all unique benchmark names present in the data
  const benchmarkNames = useMemo(() => {
    const names = new Set<string>();
    chartData.forEach(d => {
      if (d.benchmarks) {
        Object.keys(d.benchmarks).forEach(name => names.add(name));
      }
    });
    return Array.from(names).sort();
  }, [chartData]);

  // Map benchmark names to colors
  const benchmarkColors = useMemo(() => {
    const colors: Record<string, string> = {};
    benchmarkNames.forEach((name, index) => {
      colors[name] = BENCHMARK_COLORS[index % BENCHMARK_COLORS.length];
    });
    return colors;
  }, [benchmarkNames]);

  // Calculate min and max for Y-axis dynamically
  const yAxisRange = useMemo(() => {
    const portfolioValues = chartData
      .map((d) => d.y)
      .filter((v) => v !== undefined && v !== null && !isNaN(v)) as number[];

    let allBenchmarkValues: number[] = [];
    if (showBenchmark) {
      chartData.forEach(d => {
        if (d.benchmarks) {
          Object.values(d.benchmarks).forEach(v => {
            if (v !== undefined && v !== null && !isNaN(v)) {
              allBenchmarkValues.push(v);
            }
          });
        }
      });
    }

    const allValues = [...portfolioValues, ...allBenchmarkValues];

    if (allValues.length === 0) {
      return { min: 0, max: 70000 };
    }

    const maxValue = Math.max(...allValues);
    let max: number;

    if (maxValue < 10000) {
      max = Math.ceil(maxValue / 5000) * 5000;
      if (max === maxValue) max += 5000;
    } else if (maxValue < 100000) {
      const roundedUp = Math.ceil(maxValue / 10000) * 10000;
      max = roundedUp <= 60000 ? 70000 : roundedUp + 10000;
    } else {
      max = Math.ceil(maxValue / 100000) * 100000 * 1.1;
    }

    return { min: 0, max };
  }, [chartData, showBenchmark]);

  const chartOptions: EChartsOption = useMemo(() => {
    const dates = chartData.map((d) => d.x);

    // Series Data Preparation
    const portfolioSeriesData = chartData.map((d) => d.y);
    // const drawdownSeriesData = chartData.map((d) => d.drawdown);

    // Filter events
    /* const eventPoints = chartData
      .map((d, index) => {
        if (d.event) {
          return {
            name: d.x,
            value: d.y,
            xAxis: index,
            yAxis: d.y,
            itemStyle: { color: eventFill },
            eventsList: d.eventsList
          };
        }
        return null;
      })
      .filter((item) => item !== null); */

    const series: any[] = [
      {
        name: 'Portfolio',
        type: 'line',
        data: portfolioSeriesData,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        showSymbol: false,
        itemStyle: {
          color: portfolioStrokeColor
        },
        lineStyle: {
          width: 2
        }
      }
    ];

    // Add a series for EACH benchmark
    /* if (showBenchmark) {
      benchmarkNames.forEach((bName) => {
        const bData = chartData.map(d => d.benchmarks ? d.benchmarks[bName] : undefined);
        const color = benchmarkColors[bName];
        series.push({
          name: bName,
          type: 'line',
          data: bData,
          smooth: true,
          showSymbol: false,
          lineStyle: {
            width: 2,
            type: 'solid',
            color: color
          },
          itemStyle: {
            color: color
          }
        });
      });
    } */

    if (showDrawdown) {
      /* series.push({
        name: 'Drawdown',
        type: 'line',
        data: drawdownSeriesData,
        smooth: true,
        showSymbol: false,
        lineStyle: {
          width: 1,
          color: themeColors.red
        },
        itemStyle: {
          color: themeColors.red
        },
        z: 0
      }); */
    }

    // Add Events Scatter
    /* series.push({
      name: 'Events',
      type: 'scatter',
      data: eventPoints.map(ep => ({
        value: [ep.xAxis, ep.value], // Use Index as X
        eventsList: ep.eventsList,
        itemStyle: ep.itemStyle
      })),
      symbolSize: 12,
      z: 10
    }); */

    return {
      backgroundColor: 'transparent',
      legend: {
        show: false, // Hide default legend
      },
      grid: {
        top: 20,
        right: 20,
        bottom: 20, // Reset bottom padding since legend is external
        left: 50,
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        borderColor: '#333',
        textStyle: { color: '#fff' },
        axisPointer: {
          type: 'line',
          lineStyle: {
            color: alpha(themeColors.white, 0.3),
            width: 1,
            type: 'solid'
          }
        },
        formatter: (params: any) => {
          let result = '';
          if (Array.isArray(params) && params.length > 0) {
            const date = params[0].axisValue;
            result += `<div style="font-weight:bold;margin-bottom:5px;">${date}</div>`;

            params.forEach((param: any) => {
              if (param.seriesName === 'Events') {
                const data = param.data;
                if (data && data.eventsList && data.eventsList.length > 0) {
                  result += `<div style="margin-top:5px;border-top:1px solid #444;padding-top:2px;color:${eventFill}">Events:</div>`;
                  data.eventsList.forEach((evt: any) => {
                    result += `<div style="font-size:11px;">• ${evt.event_type} (${evt.ticker})</div>`;
                  });
                }
              } else {
                const value = param.value;
                if (value !== undefined && value !== null) {
                  const val = Array.isArray(value) ? value[1] : value;
                  const formatted = formatCurrencyCompact(Number(val), 1);
                  const color = param.color;

                  result += `<div style="display:flex;justify-content:space-between;align-items:center;min-width:150px;">
                     <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background-color:${color};margin-right:5px;"></span>
                     <span>${param.seriesName}:</span>
                     <span style="font-weight:bold;margin-left:10px;">${formatted}</span>
                   </div>`;
                }
              }
            });
          }
          return result;
        }
      },
      xAxis: {
        type: 'category',
        data: dates,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: alpha(themeColors.white, 0.7),
          fontSize: 12,
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: alpha(themeColors.white, 0.1),
            type: 'dashed'
          }
        }
      },
      yAxis: {
        type: 'value',
        min: yAxisRange.min,
        max: yAxisRange.max,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: alpha(themeColors.white, 0.7),
          formatter: (value: number) => formatCurrencyCompact(value, 1)
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: alpha(themeColors.white, 0.1),
            type: 'dashed'
          }
        }
      },
      series
    };
  }, [
    chartData,
    showBenchmark,
    showDrawdown,
    yAxisRange,
    portfolioStrokeColor,
    eventFill,
    benchmarkColors,
    benchmarkNames
  ]);

  const renderLegendItem = (label: string, color: string, isDot?: boolean) => (
    <Box sx={{ display: 'flex', alignItems: 'center', marginRight: 2, marginBottom: 1 }}>
      <Box
        sx={{
          width: isDot ? 10 : 20,
          height: isDot ? 10 : 3,
          borderRadius: isDot ? '50%' : 1,
          backgroundColor: color,
          marginRight: 1,
        }}
      />
      <Typography variant="caption" sx={{ color: alpha(themeColors.white, 0.7) }}>
        {label}
      </Typography>
    </Box>
  );

  if (isLoading) {
    return (
      <Box sx={styles.root}>
        <LoadingFallbackComponents />
      </Box>
    );
  }

  if (error || (!isLoading && chartData.length === 0)) {
    return (
      <Box sx={styles.root}>
        <Box sx={styles.emptyContainer}>
          <Typography variant="body2" color="textSecondary">
            No portfolio value data present
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ ...styles.root, height: 'auto', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ height: styles.chartHeight, width: '100%' }}>
        <ReactECharts
          option={chartOptions}
          style={{ height: '100%', width: '100%' }}
          notMerge={true}
          lazyUpdate={true}
        />
      </Box>

      {/* External Legend */}
      <Box sx={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginTop: 2,
        paddingLeft: 2,
        paddingRight: 2
      }}>
        {renderLegendItem('Portfolio', portfolioStrokeColor)}
        {showBenchmark && benchmarkNames.map(name => (
          <Box key={name}>
            {renderLegendItem(name, benchmarkColors[name])}
          </Box>
        ))}
        {showDrawdown && renderLegendItem('Drawdown', themeColors.red)}
        {/* <Box>
          {renderLegendItem('Events', eventFill, true)}
        </Box> */}
      </Box>
    </Box>
  );
};

export default PortfolioValueChart;

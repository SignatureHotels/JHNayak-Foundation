import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';
import { alpha } from '@mui/material';
import { themeColors } from '../../../../../theme/palette';
import { formatCurrency } from '../../../../../utils';


interface UseSentimentChartOptionsProps {
    transformedData: any[];
    echartsSentimentData: any[];
    echartsPriceData: any[];
    matchingTimestamps: Set<number>;
    sentimentRange: { min: number; max: number };
    priceRange: { min: number; max: number };
    filteredChatMessages: any[];
    startDate: string;
    endDate: string;
    timeFilter: string;
    barFilterDate?: Date | null;
    barFilterType?: 'likes' | 'dislikes' | 'all' | null;
    formatTimeLabel: (timestamp: string, filter: string) => string;
}

export const useSentimentChartOptions = ({
    transformedData,
    echartsSentimentData,
    echartsPriceData,
    matchingTimestamps,
    sentimentRange,
    priceRange,
    filteredChatMessages,
    startDate,
    endDate,
    timeFilter,
    barFilterDate,
    barFilterType,
    formatTimeLabel
}: UseSentimentChartOptionsProps) => {

    // Derived comments data from transformedData directly (since messages are not fully loaded)
    const echartsCommentsData = useMemo(() => {
        return transformedData.map(d => [d.timeValue, (d as any).commentCount || 0] as [number, number]);
    }, [transformedData]);

    const commentsRange = useMemo(() => {
        const counts = echartsCommentsData.map(d => d[1]);
        if (counts.length === 0) return { min: 0, max: 10 };
        const max = Math.max(...counts);
        return { min: 0, max: max + Math.max(1, Math.ceil(max * 0.1)) };
    }, [echartsCommentsData]);


    const chartOptions: EChartsOption = useMemo(() => {
        return {
            backgroundColor: 'transparent',
            animation: true,
            animationDuration: 1000,
            animationEasing: 'cubicOut',
            grid: {
                left: '3%',
                right: '1%',
                top: '8%',
                bottom: '5%',
                containLabel: true,
            },
            xAxis: {
                type: 'time', // Fixed vertical lines issue
                axisPointer: {
                    label: {
                        formatter: (params: any) => {
                            return formatTimeLabel(new Date(params.value).toISOString(), timeFilter);
                        }
                    }
                },
                axisLabel: {
                    color: alpha(themeColors.white, 0.7),
                    fontSize: 12,
                    hideOverlap: true, // Prevent overlapping dates
                    formatter: (value: number) => {
                        return formatTimeLabel(new Date(value).toISOString(), timeFilter);
                    }
                },
                axisLine: {
                    lineStyle: {
                        color: alpha(themeColors.white, 0.1),
                    },
                },
                splitLine: {
                    show: true,
                    lineStyle: {
                        color: alpha(themeColors.white, 0.1),
                        type: 'dashed',
                        dashOffset: 4,
                    },
                },
            },
            yAxis: [
                {
                    type: 'value',
                    name: 'Sentiment Score',
                    position: 'left',
                    min: sentimentRange.min,
                    max: sentimentRange.max,
                    axisLabel: {
                        color: alpha(themeColors.white, 0.7),
                        fontSize: 12,
                    },
                    axisPointer: {
                        label: {
                            formatter: (params: any) => {
                                return params.value.toFixed(2);
                            }
                        }
                    },
                    axisLine: {
                        lineStyle: {
                            color: alpha(themeColors.white, 0.1),
                        },
                    },
                    splitLine: {
                        show: true,
                        lineStyle: {
                            color: alpha(themeColors.white, 0.1),
                            type: 'dashed',
                            dashOffset: 4,
                        },
                    },
                },
                {
                    type: 'value',
                    name: 'Stock Price',
                    position: 'right',
                    min: priceRange.min,
                    max: priceRange.max,
                    axisLabel: {
                        color: alpha(themeColors.white, 0.7),
                        fontSize: 12,
                        formatter: (value: number) => formatCurrency(value, 0),
                    },
                    axisPointer: {
                        label: {
                            formatter: (params: any) => {
                                return formatCurrency(params.value, 0);
                            }
                        }
                    },
                    axisLine: {
                        lineStyle: {
                            color: alpha(themeColors.white, 0.1),
                        },
                    },
                    splitLine: {
                        show: false,
                    },
                },
                {
                    type: 'value',
                    name: 'Comments',
                    show: false,
                    position: 'right',
                    offset: 60,
                    min: commentsRange.min,
                    max: commentsRange.max,
                    axisLabel: {
                        color: alpha(themeColors.white, 0.7),
                        fontSize: 12,
                        formatter: (value: number) => Math.round(value).toString(),
                    },
                    axisLine: {
                        lineStyle: {
                            color: alpha(themeColors.white, 0.1),
                        },
                    },
                    splitLine: {
                        show: false,
                    },
                },
            ],
            tooltip: {
                trigger: 'axis',
                backgroundColor: themeColors.grey2 || '#1E1E1E',
                borderColor: themeColors.grey3 || '#333333',
                textStyle: {
                    color: themeColors.white,
                },
                axisPointer: {
                    type: 'line',
                    lineStyle: {
                        type: 'solid',
                        width: 1,
                        color: alpha(themeColors.white, 0.5),
                    },
                    label: {
                        backgroundColor: themeColors.grey3 || '#333333',
                        // Global formatter removed to use per-axis formatters
                    },
                },
                formatter: (params: unknown) => {
                    if (!Array.isArray(params)) return '';

                    let tooltipDate = '';
                    if (params[0] && params[0].value) {
                        const ts = params[0].value[0];
                        const dateObj = new Date(ts);
                        // Detailed format for tooltip: "Jan 12, 2024" or "Jan 12, 10:30 AM" depending on range
                        // Always include Month and Day as requested
                        if (timeFilter === 'today') {
                            tooltipDate = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        } else {
                            tooltipDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                            // Add time if available/relevant, but for long ranges Date is simpler. 
                            // If minute level data exists, maybe add time? 
                            // For 6 months, day is enough usually, but let's stick to user request "Month Date"
                        }
                    }

                    let content = `<div style="font-weight:bold;margin-bottom:5px;">${tooltipDate}</div>`;

                    const sentimentParam = params.find(
                        (p: { seriesName?: string }) => p.seriesName === 'Sentiment Score'
                    ) as { value?: [number, number] } | undefined;

                    const priceParam = params.find(
                        (p: { seriesName?: string }) => p.seriesName === 'Stock Price'
                    ) as { value?: [number, number, number | null, 'high' | 'low' | null] } | undefined;

                    const commentsParam = params.find(
                        (p: { seriesName?: string }) => p.seriesName === 'Comments'
                    ) as { value?: [number, number] } | undefined;

                    if (sentimentParam?.value) {
                        content += `Sentiment Score: ${sentimentParam.value[1].toFixed(2)}<br/>`;
                    }

                    if (priceParam?.value) {
                        content += `Stock Price: ${formatCurrency(priceParam.value[1])}<br/>`;
                        if (priceParam.value[2] !== null) {
                            const change = priceParam.value[2];
                            const color = change >= 0 ? themeColors.green : themeColors.red;
                            content += `<span style="color:${color}">${change >= 0 ? 'Increase' : 'Decrease'} of ${Math.abs(change).toFixed(2)}% in stock</span><br/>`;
                        }
                    }

                    if (commentsParam?.value) {
                        const time = commentsParam.value[0];
                        // Note: Simplified logic for filtered counts to keep hook clean, relying on visual cues or total count
                        // If complex filtering logic is needed here like in old component, we might need to pass more helpers
                        content += `Comments: ${commentsParam.value[1]}`;
                    }
                    return content || 'No data';
                },
            },
            series: [
                {
                    name: 'Sentiment Score',
                    type: 'line',
                    yAxisIndex: 0,
                    smooth: 0.6,
                    step: false,
                    showSymbol: false,
                    data: echartsSentimentData,
                    itemStyle: {
                        color: themeColors.lightBlue,
                    },
                    lineStyle: {
                        color: themeColors.lightBlue,
                        width: 2,
                    },
                    z: 2,
                    animation: true,
                    animationDuration: 2500,
                    animationEasing: 'cubicOut',
                    progressive: 400,
                    progressiveThreshold: 3000,
                },
                {
                    name: 'Stock Price',
                    type: 'line',
                    data: echartsPriceData.map((original: any) => {
                        const [time] = original;
                        const isMatching = matchingTimestamps.has(time);
                        return {
                            value: original,
                            symbol: isMatching ? 'circle' : 'none',
                            symbolSize: isMatching ? 14 : 0,
                            itemStyle: isMatching ? {
                                color: themeColors.warning,
                                borderColor: themeColors.white,
                                borderWidth: 2
                            } : undefined
                        };
                    }),
                    yAxisIndex: 1,
                    lineStyle: {
                        color: themeColors.white,
                        width: 2,
                    },
                    smooth: true,
                    animation: true,
                    animationDuration: 2500,
                    animationEasing: 'cubicOut',
                    animationDelay: 300,
                    progressive: 400,
                    progressiveThreshold: 3000,
                },
                {
                    name: 'Comments',
                    type: 'line',
                    data: echartsCommentsData,
                    symbol: 'none',
                    yAxisIndex: 2,
                    lineStyle: {
                        color: themeColors.green,
                        width: 2,
                        opacity: 0,
                    },
                    smooth: true,
                    animation: true,
                    animationDuration: 2500,
                    animationEasing: 'cubicOut',
                    animationDelay: 600,
                    progressive: 400,
                    progressiveThreshold: 3000,
                },
            ],
        };
    }, [
        transformedData,
        echartsSentimentData,
        echartsPriceData,
        echartsCommentsData,
        matchingTimestamps,
        sentimentRange,
        priceRange,
        commentsRange,
        barFilterDate,
        barFilterType,
        filteredChatMessages,
        timeFilter
    ]);

    return { chartOptions, echartsCommentsData };
};

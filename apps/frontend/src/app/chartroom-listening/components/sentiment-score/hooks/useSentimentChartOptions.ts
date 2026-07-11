import { useMemo } from 'react';
import type { EChartsOption } from 'echarts';
import { alpha } from '@mui/material';
import { themeColors } from '../../../../../theme/palette';
import { formatCurrency } from '../../../../../utils';
import { getPriceDecimalsForRange } from '../../../../insights/utils/price-formatting';


interface UseSentimentChartOptionsProps {
    transformedData: any[];
    echartsSentimentData: any[];
    echartsPriceData: any[];
    echartsPremarketData?: [number, number][];
    echartsPostmarketData?: [number, number][];
    sessionSentimentOverlay?: string[];
    echartsEventData?: any[]; // Added prop
    matchingTimestamps: Set<number>;
    sentimentRange: { min: number; max: number };
    priceRange: { min: number; max: number; interval?: number };
    filteredChatMessages: any[];
    startDate: string;
    endDate: string;
    timeFilter: string;
    barFilterDate?: Date | null;
    barFilterType?: 'likes' | 'dislikes' | 'all' | null;
    formatTimeLabel: (timestamp: string, filter: string) => string;
    currencyCode?: string;
}

export const useSentimentChartOptions = ({
    transformedData,
    echartsSentimentData,
    echartsPriceData,
    echartsPremarketData = [],
    echartsPostmarketData = [],
    sessionSentimentOverlay = ['overall'],
    echartsEventData = [], // Default empty
    matchingTimestamps,
    sentimentRange,
    priceRange,
    filteredChatMessages,
    startDate,
    endDate,
    timeFilter,
    barFilterDate,
    barFilterType,
    formatTimeLabel,
    currencyCode
}: UseSentimentChartOptionsProps) => {

    // Logic for session series names and colors moved into the series array constructor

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

    const priceDecimals = useMemo(() => {
        const prices = echartsPriceData
            .map((point) => point?.[1])
            .filter((value): value is number =>
                typeof value === 'number' && Number.isFinite(value)
            );

        return getPriceDecimalsForRange(
            prices.length ? Math.min(...prices) : undefined,
            prices.length ? Math.max(...prices) : undefined
        );
    }, [echartsPriceData]);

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
                type: 'time' as const, // Fixed vertical lines issue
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
                    interval: priceRange.interval,
                    axisLabel: {
                        color: alpha(themeColors.white, 0.7),
                        fontSize: 12,
                        formatter: (value: number) =>
                            formatCurrency(value, priceDecimals, currencyCode),
                    },
                    axisPointer: {
                        label: {
                            formatter: (params: any) => {
                                return formatCurrency(
                                    params.value,
                                    priceDecimals,
                                    currencyCode
                                );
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
                enterable: true, // Allow interaction with links
                appendToBody: true, // Ensure tooltip isn't clipped
                hideDelay: 800, // Give user more time to move cursor into tooltip
                confine: true, // Keep tooltip within chart area to prevent cutoff
                textStyle: {
                    color: themeColors.white,
                },
                extraCssText: 'max-width: 320px; white-space: normal; box-shadow: 0 4px 12px rgba(0,0,0,0.5); border-radius: 8px; z-index: 9999; pointer-events: auto;',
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
                    const sentimentParam = params.find(
                        (p: { seriesName?: string }) => p.seriesName === 'Sentiment Score'
                    ) as { value?: [number, number] } | undefined;

                    const priceParam = params.find(
                        (p: { seriesName?: string }) => p.seriesName === 'Stock Price'
                    ) as { value?: [number, number, number | null, 'high' | 'low' | null, boolean] } | undefined;

                    // Prefer sentiment x for the date label so it matches the calendar day on the axis.
                    const dateTs =
                        sentimentParam?.value?.[0] ??
                        priceParam?.value?.[0] ??
                        params[0]?.value?.[0];
                    if (dateTs != null) {
                        const dateObj = new Date(dateTs);
                        if (timeFilter === 'today') {
                            const monthDay = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                            const time = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
                            tooltipDate = `${monthDay}, ${time}`;
                        } else {
                            tooltipDate = dateObj.toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                            });
                        }
                    }

                    const isAM = priceParam?.value?.[4];
                    let content = `<div style="font-weight:bold;margin-bottom:5px;">${tooltipDate}${isAM ? ' <span style="color: #FFA500; font-size: 10px;">[After-Market]</span>' : ''}</div>`;

                    const commentsParam = params.find(
                        (p: { seriesName?: string }) => p.seriesName === 'Comments'
                    ) as { value?: [number, number] } | undefined;

                    const eventsParam = params.find(
                        (p: { seriesName?: string }) => p.seriesName === 'Events'
                    ) as { data?: any } | undefined;


                    if (sentimentParam?.value) {
                        content += `Sentiment Score: ${sentimentParam.value[1].toFixed(2)}<br/>`;
                    }

                    const premarketParam = params.find(
                        (p: { seriesName?: string }) => p.seriesName === 'Premarket Sentiment'
                    ) as { value?: [number, number] } | undefined;
                    if (premarketParam?.value) {
                        content += `Premarket: ${premarketParam.value[1].toFixed(2)}<br/>`;
                    }

                    const postmarketParam = params.find(
                        (p: { seriesName?: string }) => p.seriesName === 'Postmarket Sentiment'
                    ) as { value?: [number, number] } | undefined;
                    if (postmarketParam?.value) {
                        content += `Postmarket: ${postmarketParam.value[1].toFixed(2)}<br/>`;
                    }

                    if (priceParam?.value) {
                        content += `Stock Price: ${formatCurrency(priceParam.value[1], priceDecimals, currencyCode)}<br/>`;
                        if (priceParam.value[2] !== null) {
                            const change = priceParam.value[2];
                            const color = change >= 0 ? themeColors.green : themeColors.red;
                            content += `<span style="color:${color}">${change >= 0 ? 'Increase' : 'Decrease'} of ${Math.abs(change).toFixed(2)}% in stock</span><br/>`;
                        }
                    }

                    if (commentsParam?.value) {
                        content += `Comments: ${commentsParam.value[1]}`;
                    }

                    if (eventsParam && eventsParam.data) {
                        const data = eventsParam.data;
                        content += `<div style="margin-top:5px;border-top:1px solid rgba(255,255,255,0.1);padding-top:2px;font-style:italic;color:${themeColors.warning}">Events:</div>`;

                        const getEventHtml = (label: string, source?: string) => `
                           <div style="margin-top:4px;color:#ddd;font-size:11px;">
                               <div style="font-weight:600;margin-bottom:2px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;text-overflow:ellipsis;line-height:1.4;">
                                   • ${label}
                               </div>
                               ${source ? `<a href="${source}" target="_blank" style="color:${themeColors.warning};text-decoration:underline;cursor:pointer;display:block;margin-top:1px;">Read Source</a>` : ''}
                           </div>
                        `;

                        if (data.events && data.events.length > 0) {
                            // Limit to showing max 3 events to prevent endless tooltips
                            const displayEvents = data.events.slice(0, 3);
                            displayEvents.forEach((e: any) => {
                                content += getEventHtml(e.label, e.source);
                            });
                            if (data.events.length > 3) {
                                content += `<div style="margin-top:2px;font-size:10px;color:#aaa;">+${data.events.length - 3} more events</div>`;
                            }
                        } else {
                            content += getEventHtml(data.label, data.source);
                        }
                        content += `<div style="margin-top:6px;font-size:10px;color:#aaa;font-style:italic;">(Click dot to open source)</div>`;
                    }

                    return content || 'No data';
                },
            },
            series: [
                {
                    name: 'Sentiment Score',
                    type: 'line' as const,
                    yAxisIndex: 0,
                    // Keep false so the line matches raw avg_sentiment_score
                    // (smooth splines overshoot and show fake non-zero values).
                    smooth: false,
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
                ...(echartsPremarketData.length > 0
                    ? [
                        {
                            name: 'Premarket Sentiment',
                            type: 'line' as const,
                            yAxisIndex: 0,
                            smooth: false,
                            step: false,
                            showSymbol: false,
                            connectNulls: true,
                            data: echartsPremarketData,
                            itemStyle: {
                                color: themeColors.warning,
                            },
                            lineStyle: {
                                color: themeColors.warning,
                                width: 2,
                                type: 'dashed' as const,
                            },
                            z: 3,
                            animation: true,
                            animationDuration: 2500,
                            animationEasing: 'cubicOut' as const,
                        },
                    ]
                    : []),
                ...(echartsPostmarketData.length > 0
                    ? [
                        {
                            name: 'Postmarket Sentiment',
                            type: 'line' as const,
                            yAxisIndex: 0,
                            smooth: false,
                            step: false,
                            showSymbol: false,
                            connectNulls: true,
                            data: echartsPostmarketData,
                            itemStyle: {
                                color: themeColors.primaryButtonText,
                            },
                            lineStyle: {
                                color: themeColors.primaryButtonText,
                                width: 2,
                                type: 'dashed' as const,
                            },
                            z: 3,
                            animation: true,
                            animationDuration: 2500,
                            animationEasing: 'cubicOut' as const,
                        },
                    ]
                    : []),
                {
                    name: 'Stock Price',
                    type: 'line' as const,
                    data: echartsPriceData,
                    showSymbol: false,
                    yAxisIndex: 1,
                    connectNulls: true,
                    lineStyle: {
                        color: themeColors.white,
                        width: 2,
                    },
                    z: 5,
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
                    type: 'line' as const,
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
                {
                    name: 'Events',
                    type: 'scatter' as const,
                    symbolSize: 12,
                    yAxisIndex: 1, // Use Price Axis (Right)
                    itemStyle: {
                        color: themeColors.warning, // Or a distinct color
                        opacity: 0.9,
                        borderColor: '#fff',
                        borderWidth: 1,
                    },
                    emphasis: {
                        scale: 1.5,
                        itemStyle: {
                            borderColor: themeColors.white,
                            borderWidth: 2,
                            shadowBlur: 10,
                            shadowColor: themeColors.warning
                        }
                    },
                    data: echartsEventData,
                    z: 20, // High Z-Index for clicking
                    cursor: 'pointer',
                },
            ] as any,
        };
    }, [
        transformedData,
        echartsSentimentData,
        echartsPriceData,
        echartsPremarketData,
        echartsPostmarketData,
        echartsCommentsData,
        echartsEventData, // Dependency
        matchingTimestamps,
        sentimentRange,
        priceRange,
        commentsRange,
        priceDecimals,
        barFilterDate,
        barFilterType,
        filteredChatMessages,
        timeFilter,
        currencyCode,
        startDate,
        endDate,
    ]);

    return { chartOptions, echartsCommentsData };
};

import { useMemo } from 'react';
import { ChatroomStocksChatSentiments } from '@ef-workspace/shared-utility';

interface TransformedDataPoint {
  time: string;
  timestamp: string;
  sentimentScore: number | null;
}

interface CommentsLineData {
  commentsByTime: Map<string, number>;
  echartsCommentsData: [string, number][];
  sentimentChangeTimestamps: Set<string>;
  commentsRange: { min: number; max: number };
}

/**
 * Custom hook to process comments data for the chart
 * - Aggregates comments by time period
 * - Detects sentiment changes
 * - Prepares data for ECharts comments line
 */
export const useCommentsLineData = (
  chatMessages: ChatroomStocksChatSentiments[],
  transformedData: TransformedDataPoint[],
  startDate: string,
  endDate: string
): CommentsLineData => {
  // Aggregate comments by time period (matching chart's time buckets)
  const commentsByTime = useMemo(() => {
    const commentsMap = new Map<string, number>();
    const startDateObj = new Date(startDate);
    const endDateObj = new Date(endDate);

    // Filter comments by date range - use analyzed_at field
    const filteredComments = chatMessages.filter((msg) => {
      if (!msg.analyzed_at) return false;
      const msgDate = new Date(msg.analyzed_at);
      return msgDate >= startDateObj && msgDate <= endDateObj;
    });

    // Group comments by matching time labels from transformedData
    filteredComments.forEach((msg) => {
      if (!msg.analyzed_at) return;
      const msgDate = new Date(msg.analyzed_at);

      // Find the closest time label in transformedData
      let closestTime = '';
      let minDiff = Infinity;

      transformedData.forEach((d) => {
        const dataTime = new Date(d.timestamp);
        const diff = Math.abs(dataTime.getTime() - msgDate.getTime());
        if (diff < minDiff) {
          minDiff = diff;
          closestTime = d.time;
        }
      });

      if (closestTime) {
        commentsMap.set(closestTime, (commentsMap.get(closestTime) || 0) + 1);
      }
    });

    return commentsMap;
  }, [chatMessages, transformedData, startDate, endDate]);


  // Prepare comments data for chart - map to chart time labels
  const echartsCommentsData = useMemo(() => {
    return transformedData.map((d) => {
      const count = commentsByTime.get(d.time) || 0;
      return [d.time, count] as [string, number];
    });
  }, [transformedData, commentsByTime]);

  // Detect sentiment changes - timestamps where sentiment significantly changes
  const sentimentChangeTimestamps = useMemo(() => {
    const changes = new Set<string>();
    const threshold = 0.2; // Minimum change to be considered significant

    for (let i = 1; i < transformedData.length; i++) {
      const prev = transformedData[i - 1];
      const curr = transformedData[i];

      if (
        prev.sentimentScore !== null &&
        prev.sentimentScore !== undefined &&
        curr.sentimentScore !== null &&
        curr.sentimentScore !== undefined
      ) {
        const diff = Math.abs(curr.sentimentScore - prev.sentimentScore);
        if (diff >= threshold) {
          changes.add(curr.time);
        }
      }
    }

    return changes;
  }, [transformedData]);

  // Calculate comments range for Y-axis
  const commentsRange = useMemo(() => {
    const commentCounts = Array.from(commentsByTime.values());
    if (commentCounts.length === 0) {
      return { min: 0, max: 10 };
    }
    const max = Math.max(...commentCounts);
    const padding = Math.max(1, Math.ceil(max * 0.1));
    return {
      min: 0,
      max: max + padding,
    };
  }, [commentsByTime]);

  return {
    commentsByTime,
    echartsCommentsData,
    sentimentChangeTimestamps,
    commentsRange,
  };
};


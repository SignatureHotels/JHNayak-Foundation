import { AxiosInstance } from 'axios';
import { fetchWithAuth } from '../../utils/auth-fetch';
import {
  StocksChatroomFilters,
  StocksSentimentAnalysis,
  StocksPriceDataHistory,
  StocksWordCloudMetrics,
  ChatroomStocksAlerts,
  ChatroomAiChatInteractions,
  ChatroomStocksNewsChat,
  ChatroomStocksChatSentiments,
  StocksSentimentLatest,
  PaginatedResponse,
  ChatRequestPayload,
  ChatResponse,
} from '@ef-workspace/shared-utility';
import apiClient from '../../utils/api-client';

export interface FilteredSentimentMessage {
  message_id: number;
  source_message_id: number;
  message_author: string;
  message_text: string | { text_en?: string; lang?: string; content?: string;[key: string]: unknown };
  source_name: string;
  platform: string;
  country: string;
  main_source_url: string;
  source_url?: string;
  llm_sentiment_score: number;
  llm_sentiment_label: string;
  is_bullish: boolean;
  is_bearish: boolean;
  is_sarcasm: boolean;
  confidence_score: number;
  count_likes: number;
  count_dislikes: number;
  analyzed_at: string;
}

export interface FilteredSentimentDateResult {
  date: string;
  total_messages: number;
  avg_sentiment_score: number;
  /** Session split from chatroom filtered-sentiment API (optional). */
  premarket_sentiment?: number | null;
  postmarket_sentiment?: number | null;
  sentiment_label: string;
  strong_positive_count: number;
  positive_count: number;
  neutral_count: number;
  negative_count: number;
  strong_negative_count: number;
  total_likes: number;
  total_dislikes: number;
  avg_confidence: number;
  avg_engagement_weight: number;
  weighted_sentiment_score: number;
  weighted_sentiment_label: string;
  influencer_messages: number;
  influencer_percentage: number;
  messages: FilteredSentimentMessage[];
}

/**
 * One keyword/theme from the external `filtered-sentiment` response when
 * `include_keyword_samples` is on. `message_count` is the true (uncapped)
 * weight; `sample_messages` is a capped sample (top `max_sample_per_keyword`)
 * used for the word-click drill-down.
 */
export interface FilteredSentimentWordCloudItem {
  keyword: string;
  message_count: number;
  message_ids?: number[];
  sample_messages?: FilteredSentimentMessage[];
}

export interface FilteredSentimentResponse {
  success: boolean;
  stock_id: string;
  ticker: string;
  company_name: string;
  filters_applied: {
    source_names?: string[];
    influencers?: string[];
    platforms?: string[];
    countries?: string[];
    main_source_urls?: string[];
  };
  date_results: FilteredSentimentDateResult[];
  total_dates: number;
  total_messages: number;
  overall_avg_sentiment: number;
  overall_sentiment_label: string;
  overall_weighted_sentiment: number;
  overall_weighted_label: string;
  wordcloud?: FilteredSentimentWordCloudItem[];
  csv_download_url?: string | null;
  error?: string;
}

export interface StockMetadataResponse {
  success: boolean;
  stock_id: string;
  ticker: string;
  company_name: string;
  source_names: string[];
  influencers: string[];
  platforms: string[];
  countries: string[];
  main_source_urls: string[];
  available_dates: string[];
  total_messages: number;
  total_influencer_messages: number;
  date_range: unknown;
  error?: string;
}

export interface ChatSentimentStreamEvent {
  event_type?: string;
  data_type?: string;
  event?: string;
  type?: string;
  session_id?: string | number;
  answer?: string;
  message?: string;
  final_answer?: string;
  causality_analysis?: string;
  chat_data_filename?: string;
  final_answer_file?: string;
  relevant_messages?: unknown[];
  data?: ChatSentimentStreamEvent;
  payload?: ChatSentimentStreamEvent;
}

export interface ChatDataCommentItem {
  message_text?: unknown;
  [key: string]: unknown;
}

interface ChatDataSqlResultSet {
  query_id?: string;
  query_category?: string;
  results?: unknown[];
  [key: string]: unknown;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isSqlResultSet = (value: unknown): value is ChatDataSqlResultSet =>
  isRecord(value);

const toChatDataCommentItem = (value: unknown): ChatDataCommentItem =>
  isRecord(value) ? value : {};

export const getStocksChatroomFilters = async (
  apiClient: AxiosInstance
): Promise<StocksChatroomFilters[]> => {
  const response = await apiClient.get<StocksChatroomFilters[]>(
    `/chatroom-listening/filters`
  );
  return response.data;
};

export const getStocksSentimentAnalysis = async (
  apiClient: AxiosInstance,
  stockId: number,
  filters?: {
    startDate?: string;
    endDate?: string;
    sentimentLabel?: string;
  }
): Promise<StocksSentimentAnalysis[]> => {
  const params = new URLSearchParams();
  if (filters?.startDate) {
    params.append('startDate', filters.startDate);
  }
  if (filters?.endDate) {
    params.append('endDate', filters.endDate);
  }
  if (filters?.sentimentLabel && filters.sentimentLabel !== 'all') {
    params.append('sentimentLabel', filters.sentimentLabel);
  }

  const queryString = params.toString();
  const url = `/chatroom-listening/sentiment-analysis/${stockId}${queryString ? `?${queryString}` : ''
    }`;

  const response = await apiClient.get<StocksSentimentAnalysis[]>(url);
  return response.data;
};

export const getStocksPriceDataHistory = async (
  apiClient: AxiosInstance,
  stockId: number,
  filters?: {
    startDate?: string;
    endDate?: string;
  }
): Promise<StocksPriceDataHistory[]> => {
  const params = new URLSearchParams();
  if (filters?.startDate) {
    params.append('startDate', filters.startDate);
  }
  if (filters?.endDate) {
    params.append('endDate', filters.endDate);
  }

  const queryString = params.toString();
  const url = `/chatroom-listening/price-data-history/${stockId}${queryString ? `?${queryString}` : ''}`;

  const response = await apiClient.get<StocksPriceDataHistory[]>(url);
  return response.data;
};

export const getStocksWordCloudMetrics = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksWordCloudMetrics[]> => {
  const response = await apiClient.get<StocksWordCloudMetrics[]>(
    `/chatroom-listening/word-cloud-metrics/${stockId}`
  );
  return response.data;
};

export const getChatroomStocksAlerts = async (
  apiClient: AxiosInstance,
  stockId: number,
  limit?: number,
  offset?: number,
  filters?: {
    startDate?: string;
    endDate?: string;
    alertType?: string;
    excludeAlertTypes?: string[];
    includeTotal?: boolean;
  }
): Promise<PaginatedResponse<ChatroomStocksAlerts>> => {
  const params: Record<string, unknown> = { limit, offset };
  if (filters?.startDate) params.startDate = filters.startDate;
  if (filters?.endDate) params.endDate = filters.endDate;
  if (filters?.alertType) params.alertType = filters.alertType;
  if (filters?.excludeAlertTypes?.length) {
    params.excludeAlertTypes = filters.excludeAlertTypes.join(',');
  }
  if (filters?.includeTotal === true) {
    params.includeTotal = true;
  }

  const response = await apiClient.get<PaginatedResponse<ChatroomStocksAlerts>>(
    `/chatroom-listening/stocks-alerts/${stockId}`,
    { params }
  );
  return response.data;
};

export const getChatroomAiChatInteractions = async (
  apiClient: AxiosInstance,
  stockId: number,
  limit?: number,
  offset?: number,
  sessionId?: string,
  username?: string,
  chatbot_mode?: string
): Promise<PaginatedResponse<ChatroomAiChatInteractions>> => {
  const response = await apiClient.get<PaginatedResponse<ChatroomAiChatInteractions>>(
    `/chatroom-listening/ai-chat-interactions/${stockId}`,
    {
      params: { limit, offset, session_id: sessionId, username, chatbot_mode }
    }
  );
  return response.data;
};

export const getChatroomStocksNewsChat = async (
  apiClient: AxiosInstance,
  stockId: number,
  limit?: number,
  offset?: number,
  startDate?: string,
  endDate?: string
): Promise<PaginatedResponse<ChatroomStocksNewsChat>> => {
  const response = await apiClient.get<PaginatedResponse<ChatroomStocksNewsChat>>(
    `/chatroom-listening/stocks-news-chat/${stockId}`,
    {
      params: { limit, offset, startDate, endDate },
    }
  );
  return response.data;
};

export const getChatroomStocksChatSentiments = async (
  apiClient: AxiosInstance,
  stockId: number,
  filters?: {
    startDate?: string;
    endDate?: string;
  }
): Promise<ChatroomStocksChatSentiments[]> => {
  const params = new URLSearchParams();
  if (filters?.startDate) {
    params.append('startDate', filters.startDate);
  }
  if (filters?.endDate) {
    params.append('endDate', filters.endDate);
  }

  const queryString = params.toString();
  const url = `/chatroom-listening/chat-sentiments/${stockId}${queryString ? `?${queryString}` : ''
    }`;

  const response = await apiClient.get<ChatroomStocksChatSentiments[]>(url);
  return response.data;
};

export const getStocksSentimentLatest = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StocksSentimentLatest[]> => {
  const response = await apiClient.get<StocksSentimentLatest[]>(
    `/chatroom-listening/sentiment-latest/${stockId}`
  );
  return response.data;
};

// AI Chatbot Sentiment API
// Using shared types to ensure consistency with Research Copilot

export const postChatSentiment = async (
  apiClient: AxiosInstance,
  request: ChatRequestPayload
): Promise<ChatResponse> => {
  const response = await apiClient.post<ChatResponse>(
    `/ai-integration/chat`,
    request
  );
  return response.data;
};

export const streamChatSentiment = async function* (
  request: ChatRequestPayload
): AsyncGenerator<ChatSentimentStreamEvent, void, unknown> {
  const baseUrl = apiClient.defaults.baseURL || '/api'; // Fallback to /api if not set, though it usually is
  // Using fetch because axios doesn't support streaming seamlessly in browser
  const response = await fetchWithAuth(`${baseUrl}/ai-integration/chat/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request)
  });

  if (!response.body) throw new Error('ReadableStream not supported');

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith(':')) continue;

        // console.log('Line:', trimmed); // Debug

        if (trimmed.startsWith('data:')) {
          try {
            const jsonStr = trimmed.replace(/^data:\s*/, '');
            // console.log('Parsing:', jsonStr); // Debug
            const json = JSON.parse(jsonStr);
            console.log('Yielding:', json); // Debug
            yield json;
          } catch (e) {
            console.warn('Failed to parse SSE data', e);
          }
        } else if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
          // New: Handle case where ALB returns raw JSON without 'data:' prefix
          try {
            const json = JSON.parse(trimmed);
            console.log('Yielding raw JSON:', json); // Debug
            yield json;
          } catch (e) {
            // Ignore if not valid JSON
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
};

// --- External API Integrations ---

export const getFilteredSentiment = async (
  apiClient: AxiosInstance,
  stockId: number,
  dates: string[],
  filters?: {
    source_names?: string[];
    influencers?: string[];
    platforms?: string[];
    countries?: string[];
    main_source_urls?: string[];
  },
  includeMessages = true, // Default to true to maintain backward compatibility
  includeKeywordSamples = true // Default to true for word cloud
): Promise<FilteredSentimentResponse> => {
  const response = await apiClient.post<FilteredSentimentResponse>(
    `/chatroom-listening/external/filtered-sentiment`,
    {
      stock_id: stockId,
      dates: dates,
      filters: filters,
      include_messages: includeMessages,
      include_keyword_samples: includeKeywordSamples
    }
  );
  return response.data;
};

export const getStockMetadata = async (
  apiClient: AxiosInstance,
  stockId: number
): Promise<StockMetadataResponse> => {
  const response = await apiClient.get<StockMetadataResponse>(
    `/chatroom-listening/external/metadata/${stockId}`
  );
  return response.data;
};

// Search stock comments
export const searchStockComments = async (
  apiClient: AxiosInstance,
  stockId: number,
  text: string,
  topK = 20
): Promise<{
  match_count: number;
  results: {
    message_id: string; // or number based on backend, assumed string from images usually
    text: string;
    similarity: number;
    source: string;
    // timestamp?
    // User request image had minimal info. Assuming text and maybe source.
    // Let's use 'any' for now to be safe until we see actual response or assume standard struct.
    [key: string]: unknown;
  }[];
  csv_download_url: string; // The backend returns relative link likely
}> => {
  const response = await apiClient.post(
    `/chatroom-listening/stock-comments/search`,
    {
      stock_id: stockId,
      text: text,
      top_k: topK
    }
  );
  return response.data;
};

// Get chat data file (comments)
export const getChatDataFile = async (
  apiClient: AxiosInstance,
  filename: string
): Promise<{
  total_found: number;
  results: Record<string, unknown>[];
  csv_download_url: string;
}> => {
  const response = await apiClient.get(
    `/ai-integration/chat/data/${filename}`
  );

  console.log('[API] getChatDataFile raw response:', response.data);

  // Map the new response structure
  let results: Record<string, unknown>[] = [];

  // Logic to handle the provided JSON structure
  // Structure: response.data.data.retrieved_data.sql_results -> array of objects -> results array
  if (response.data?.data?.retrieved_data?.sql_results) {
    const sqlResults: ChatDataSqlResultSet[] = Array.isArray(response.data.data.retrieved_data.sql_results)
      ? response.data.data.retrieved_data.sql_results.filter(isSqlResultSet)
      : [];

    // Heuristic: Find the result set that looks most like comments.
    // 1. Must be an array with items.
    // 2. Items should ideally have 'message_text'.
    // 3. Among candidates, prefer the one with the most items (usually the main retrieval).

    let bestCandidate: ChatDataSqlResultSet | null = null;
    let maxLen = -1;

    // First pass: Look for result sets containing 'message_text'
    for (const res of sqlResults) {
      if (Array.isArray(res.results) && res.results.length > 0) {
        const sample = res.results[0] as { message_text?: unknown };
        // Check signature of a comment
        if (sample?.message_text !== undefined) {
          if (res.results.length > maxLen) {
            maxLen = res.results.length;
            bestCandidate = res;
          }
        }
      }
    }

    // Second pass: If no message_text found, fallback to 'RANK' category
    if (!bestCandidate) {
      const rankResult = sqlResults.find((r) => r.query_category === 'RANK' && Array.isArray(r.results) && r.results.length > 0);
      if (rankResult) bestCandidate = rankResult;
    }

    // Third pass: Fallback to any SELECT with data
    if (!bestCandidate) {
      bestCandidate = sqlResults.find((r) => r.query_category === 'SELECT' && Array.isArray(r.results) && r.results.length > 0) ?? null;
    }

    if (bestCandidate && Array.isArray(bestCandidate.results)) {
      console.log(`[API] Selected result set from query_id: ${bestCandidate.query_id}, count: ${bestCandidate.results.length}`);

      results = bestCandidate.results.map((rawItem) => {
        const item = toChatDataCommentItem(rawItem);
        // message_text is often a JSON string, we need to parse it for the UI to see 'content' or 'text_en'
        let parsedText: Record<string, unknown> = {};
        if (item.message_text && typeof item.message_text === 'string') {
          try {
            parsedText = JSON.parse(item.message_text);
            if (!isRecord(parsedText)) {
              parsedText = {};
            }
          } catch {
            // Only warn if it looks like json but failed? Or just silent.
            // Some text might be just string.
          }
        }
        // Merge parsed text fields into the main object
        return {
          ...item,
          ...parsedText
        };
      });
    }
  } else if (Array.isArray(response.data)) {
    results = response.data;
  } else if (response.data && Array.isArray(response.data.data)) {
    results = response.data.data;
  } else if (response.data && Array.isArray(response.data.results)) {
    results = response.data.results;
  }

  console.log(`[API] Extracted ${results.length} comments`);

  return {
    total_found: results.length,
    results: results,
    csv_download_url: ''
  };
};

// Download CSV
// We will construct the URL directly for the button usually, or fetch blob.
// If we fetch blob:
export const downloadStockCommentsCsv = async (
  apiClient: AxiosInstance,
  filename: string
): Promise<Blob> => {
  const response = await apiClient.get(
    `/chatroom-listening/stock-comments/download/${filename}`,
    {
      responseType: 'blob'
    }
  );
  return response.data;
};

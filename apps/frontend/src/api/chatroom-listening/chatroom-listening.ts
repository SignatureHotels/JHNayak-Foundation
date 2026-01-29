import { AxiosInstance } from 'axios';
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
} from '@ef-workspace/shared-utility';

export interface FilteredSentimentMessage {
  message_id: number;
  source_message_id: number;
  message_author: string;
  message_text: string | { text_en?: string; lang?: string; content?: string;[key: string]: any };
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
  wordcloud: any[];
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
  date_range: any;
  error?: string;
}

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
  const url = `/chatroom-listening/price-data-history/${stockId}${queryString ? ` ?${queryString}` : ''
    }`;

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
  }
): Promise<PaginatedResponse<ChatroomStocksAlerts>> => {
  const params: any = { limit, offset };
  if (filters?.startDate) params.startDate = filters.startDate;
  if (filters?.endDate) params.endDate = filters.endDate;
  if (filters?.alertType) params.alertType = filters.alertType;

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
  username?: string
): Promise<PaginatedResponse<ChatroomAiChatInteractions>> => {
  const response = await apiClient.get<PaginatedResponse<ChatroomAiChatInteractions>>(
    `/chatroom-listening/ai-chat-interactions/${stockId}`,
    {
      params: { limit, offset, session_id: sessionId, username }
    }
  );
  return response.data;
};

export const getChatroomStocksNewsChat = async (
  apiClient: AxiosInstance,
  stockId: number,
  limit?: number,
  offset?: number
): Promise<PaginatedResponse<ChatroomStocksNewsChat>> => {
  const response = await apiClient.get<PaginatedResponse<ChatroomStocksNewsChat>>(
    `/chatroom-listening/stocks-news-chat/${stockId}`,
    {
      params: { limit, offset },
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
import { ChatRequestPayload, ChatResponse } from '@ef-workspace/shared-utility';

export const postChatSentiment = async (
  apiClient: AxiosInstance,
  request: ChatRequestPayload
): Promise<ChatResponse> => {
  const response = await apiClient.post<ChatResponse>(
    `/ai-integration/chat/sentiment`,
    request
  );
  return response.data;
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
  includeMessages: boolean = true, // Default to true to maintain backward compatibility
  includeKeywordSamples: boolean = true // Default to true for word cloud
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
  topK: number = 20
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
    [key: string]: any;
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

// Search stock comments V2 using filename
export const searchStockCommentsV2 = async (
  apiClient: AxiosInstance,
  filename: string
): Promise<{
  total_found: number;
  results: any[];
  csv_download_url: string;
}> => {
  const response = await apiClient.post(
    `/chatroom-listening/stock-comments/search-v2`,
    {
      filename: filename
    }
  );
  return response.data;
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

import { AxiosInstance } from 'axios';
import {
  TwinCompanyRelationshipGroup,
  TwinCompanySuggestedQuestion,
  TwinGraphEdge,
  TwinGraphNode,
  TwinLatestRun,
  TwinTruthSearchResult,
} from '@ef-workspace/shared-utility';

export const getTwinLatestRun = async (
  apiClient: AxiosInstance,
  ticker: string
): Promise<TwinLatestRun | null> => {
  const response = await apiClient.get<TwinLatestRun | null>(
    '/digital-twin/latest-run',
    { params: { ticker } }
  );
  return response.data;
};

export const getTwinGraphNodes = async (
  apiClient: AxiosInstance,
  ticker: string,
  nodeType?: string,
  limit = 500
): Promise<TwinGraphNode[]> => {
  const response = await apiClient.get<TwinGraphNode[]>(
    '/digital-twin/graph-nodes',
    {
      params: {
        ticker,
        ...(nodeType ? { nodeType } : {}),
        limit,
      },
    }
  );
  return response.data;
};

export type TwinRelationshipGroupsParams = {
  availableOnly?: boolean;
};

export const getTwinRelationshipGroups = async (
  apiClient: AxiosInstance,
  ticker: string,
  params: TwinRelationshipGroupsParams = {}
): Promise<TwinCompanyRelationshipGroup[]> => {
  const response = await apiClient.get<TwinCompanyRelationshipGroup[]>(
    '/digital-twin/relationship-groups',
    {
      params: {
        ticker,
        availableOnly: params.availableOnly !== false,
      },
    }
  );
  return response.data;
};

export type TwinGraphEdgesParams = {
  edgeType?: string;
  relationshipStage?: string;
  currentOnly?: boolean;
  limit?: number;
};

export const getTwinGraphEdges = async (
  apiClient: AxiosInstance,
  ticker: string,
  params: TwinGraphEdgesParams = {}
): Promise<TwinGraphEdge[]> => {
  const response = await apiClient.get<TwinGraphEdge[]>(
    '/digital-twin/graph-edges',
    {
      params: {
        ticker,
        ...(params.edgeType ? { edgeType: params.edgeType } : {}),
        ...(params.relationshipStage
          ? { relationshipStage: params.relationshipStage }
          : {}),
        currentOnly: params.currentOnly !== false,
        limit: params.limit ?? 1000,
      },
    }
  );
  return response.data;
};

export type TwinEvidenceSearchParams = {
  language?: string;
  asOfDate?: string;
  limit?: number;
};

export type TwinSuggestedQuestionsParams = {
  language?: string;
  limit?: number;
};

export const getTwinSuggestedQuestions = async (
  apiClient: AxiosInstance,
  ticker: string,
  params: TwinSuggestedQuestionsParams = {}
): Promise<TwinCompanySuggestedQuestion[]> => {
  const response = await apiClient.get<TwinCompanySuggestedQuestion[]>(
    '/digital-twin/suggested-questions',
    {
      params: {
        ticker,
        language: params.language ?? 'en',
        limit: params.limit ?? 100,
      },
    }
  );
  return response.data;
};

export const getTwinEvidenceSearch = async (
  apiClient: AxiosInstance,
  ticker: string,
  query: string,
  params: TwinEvidenceSearchParams = {}
): Promise<TwinTruthSearchResult[]> => {
  const response = await apiClient.get<TwinTruthSearchResult[]>(
    '/digital-twin/evidence-search',
    {
      params: {
        ticker,
        query,
        language: params.language ?? 'en',
        ...(params.asOfDate ? { asOfDate: params.asOfDate } : {}),
        limit: params.limit ?? 20,
      },
    }
  );
  return response.data;
};

export interface CoPilotSource {
  id: string;
  type: 'filing_quote' | 'document_chunk' | 'metric' | 'event' | 'graph_edge' | string;
  used: boolean;
  title: string;
  url: string | null;
  quote?: string;
  evidence_text?: string;
  published_at?: string;
  source_key?: string;
  score?: number | null;
  locator?: any;
}

export interface CoPilotAnswer {
  answer: string;
  answer_type: 'structured_provider_fact' | 'unknown' | string;
  verdict: 'answerable' | 'partial' | 'blocked' | string;
  capability?: string;
  confidence?: number;
  as_of?: string;
  company?: { ticker: string; name: string };
  sources?: CoPilotSource[];
  limitations?: string[];
  session_id: string | null;
  resolved_question: string | null;
}

export interface CoPilotSession {
  session_id: string;
  title: string;
  default_ticker: string;
  status: 'active' | 'archived' | string;
  message_count: number;
  last_activity_at: string;
}

export interface CoPilotMessage {
  seq: number;
  role: 'user' | 'assistant' | string;
  content: string;
  raw_question?: string;
  resolved_question?: string | null;
  answer_meta?: {
    verdict?: string;
    confidence?: number;
    sources?: CoPilotSource[];
    limitations?: string[];
    answer_type?: string;
    as_of?: string;
  } | null;
}

export interface CoPilotSessionDetails {
  session: CoPilotSession;
  messages: CoPilotMessage[];
}

export interface CoPilotCapabilities {
  answerable: Array<{ capability: string; title?: string; examples?: string[] }>;
  partial: Array<{ capability: string; caveat?: string }>;
  blocked: Array<{ capability: string; missing?: string; reason?: string }>;
}

export const askCoPilot = async (
  apiClient: AxiosInstance,
  ticker: string,
  question: string,
  sessionId?: string | null,
  newSession?: boolean
): Promise<CoPilotAnswer> => {
  const response = await apiClient.post<CoPilotAnswer>('/digital-twin/ask', {
    ticker,
    question,
    session_id: sessionId,
    new_session: newSession,
  });
  return response.data;
};

export const getCoPilotSessions = async (
  apiClient: AxiosInstance,
  limit = 50,
  offset = 0
): Promise<{ sessions: CoPilotSession[] }> => {
  const response = await apiClient.get<{ sessions: CoPilotSession[] }>(
    '/digital-twin/sessions',
    { params: { limit, offset } }
  );
  return response.data;
};

export const createCoPilotSession = async (
  apiClient: AxiosInstance,
  defaultTicker: string,
  title?: string
): Promise<CoPilotSession> => {
  const response = await apiClient.post<CoPilotSession>('/digital-twin/sessions', {
    default_ticker: defaultTicker,
    title,
  });
  return response.data;
};

export const getCoPilotSession = async (
  apiClient: AxiosInstance,
  id: string
): Promise<CoPilotSessionDetails> => {
  const response = await apiClient.get<CoPilotSessionDetails>(
    `/digital-twin/sessions/${id}`
  );
  return response.data;
};

export const updateCoPilotSession = async (
  apiClient: AxiosInstance,
  id: string,
  body: { title?: string; status?: string }
): Promise<CoPilotSession> => {
  const response = await apiClient.patch<CoPilotSession>(
    `/digital-twin/sessions/${id}`,
    body
  );
  return response.data;
};

export const deleteCoPilotSession = async (
  apiClient: AxiosInstance,
  id: string
): Promise<void> => {
  await apiClient.delete(`/digital-twin/sessions/${id}`);
};

export const getCoPilotCapabilities = async (
  apiClient: AxiosInstance
): Promise<CoPilotCapabilities> => {
  const response = await apiClient.get<CoPilotCapabilities>(
    '/digital-twin/capabilities'
  );
  return response.data;
};


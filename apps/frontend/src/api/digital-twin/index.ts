import { AxiosInstance } from 'axios';
import {
  getTwinEvidenceSearch,
  getTwinGraphEdges,
  getTwinGraphNodes,
  getTwinLatestRun,
  getTwinRelationshipGroups,
  getTwinSuggestedQuestions,
  TwinEvidenceSearchParams,
  TwinGraphEdgesParams,
  TwinRelationshipGroupsParams,
  TwinSuggestedQuestionsParams,
  getCoPilotSessions,
  getCoPilotSession,
  getCoPilotCapabilities,
} from './digital-twin';
import { DIGITAL_TWIN_QUERY_KEYS } from './query-constants';

export const digitalTwinQueries = {
  latestRun: (ticker: string) => ({
    queryKey: DIGITAL_TWIN_QUERY_KEYS.LATEST_RUN(ticker),
    queryFn: (apiClient: AxiosInstance) => getTwinLatestRun(apiClient, ticker),
  }),
  graphNodes: (ticker: string, nodeType?: string, limit = 500) => ({
    queryKey: DIGITAL_TWIN_QUERY_KEYS.GRAPH_NODES(ticker, nodeType, limit),
    queryFn: (apiClient: AxiosInstance) =>
      getTwinGraphNodes(apiClient, ticker, nodeType, limit),
  }),
  graphEdges: (ticker: string, params: TwinGraphEdgesParams = {}) => ({
    queryKey: DIGITAL_TWIN_QUERY_KEYS.GRAPH_EDGES(
      ticker,
      params.edgeType,
      params.relationshipStage,
      params.currentOnly,
      params.limit
    ),
    queryFn: (apiClient: AxiosInstance) =>
      getTwinGraphEdges(apiClient, ticker, params),
  }),
  relationshipGroups: (
    ticker: string,
    params: TwinRelationshipGroupsParams = {}
  ) => ({
    queryKey: DIGITAL_TWIN_QUERY_KEYS.RELATIONSHIP_GROUPS(
      ticker,
      params.availableOnly
    ),
    queryFn: (apiClient: AxiosInstance) =>
      getTwinRelationshipGroups(apiClient, ticker, params),
  }),
  suggestedQuestions: (
    ticker: string,
    params: TwinSuggestedQuestionsParams = {}
  ) => ({
    queryKey: DIGITAL_TWIN_QUERY_KEYS.SUGGESTED_QUESTIONS(
      ticker,
      params.language,
      params.limit
    ),
    queryFn: (apiClient: AxiosInstance) =>
      getTwinSuggestedQuestions(apiClient, ticker, params),
  }),
  evidenceSearch: (
    ticker: string,
    query: string,
    params: TwinEvidenceSearchParams = {}
  ) => ({
    queryKey: DIGITAL_TWIN_QUERY_KEYS.EVIDENCE_SEARCH(
      ticker,
      query,
      params.language,
      params.asOfDate,
      params.limit
    ),
    queryFn: (apiClient: AxiosInstance) =>
      getTwinEvidenceSearch(apiClient, ticker, query, params),
  }),
  sessions: (limit = 50, offset = 0) => ({
    queryKey: DIGITAL_TWIN_QUERY_KEYS.SESSIONS(limit, offset),
    queryFn: (apiClient: AxiosInstance) =>
      getCoPilotSessions(apiClient, limit, offset),
  }),
  sessionHistory: (id: string) => ({
    queryKey: DIGITAL_TWIN_QUERY_KEYS.SESSION_HISTORY(id),
    queryFn: (apiClient: AxiosInstance) => getCoPilotSession(apiClient, id),
  }),
  capabilities: () => ({
    queryKey: DIGITAL_TWIN_QUERY_KEYS.CAPABILITIES(),
    queryFn: (apiClient: AxiosInstance) => getCoPilotCapabilities(apiClient),
  }),
};

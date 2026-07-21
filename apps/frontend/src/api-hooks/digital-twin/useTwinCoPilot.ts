import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import { useApiQuery } from '../../hooks/useApiQuery';
import { digitalTwinQueries } from '../../api/digital-twin';
import {
  askCoPilot,
  createCoPilotSession,
  deleteCoPilotSession,
  updateCoPilotSession,
  CoPilotSessionDetails,
  CoPilotCapabilities,
  CoPilotSession,
  CoPilotAnswer
} from '../../api/digital-twin/digital-twin';
import { ApiQueryOptions } from '../../utils/types';

export const useTwinCoPilotSessions = (
  limit = 50,
  offset = 0,
  options?: ApiQueryOptions<{ sessions: CoPilotSession[] }, Error>
) => {
  const query = digitalTwinQueries.sessions(limit, offset);
  return useApiQuery<{ sessions: CoPilotSession[] }, Error>(
    query.queryKey,
    query.queryFn,
    false,
    options || {}
  );
};

export const useTwinCoPilotSessionHistory = (
  id: string,
  options?: ApiQueryOptions<CoPilotSessionDetails, Error>
) => {
  const query = digitalTwinQueries.sessionHistory(id);
  return useApiQuery<CoPilotSessionDetails, Error>(
    query.queryKey,
    query.queryFn,
    false,
    {
      ...options,
      enabled: options?.enabled !== undefined ? options.enabled : !!id,
    }
  );
};

export const useTwinCoPilotCapabilities = (
  options?: ApiQueryOptions<CoPilotCapabilities, Error>
) => {
  const query = digitalTwinQueries.capabilities();
  return useApiQuery<CoPilotCapabilities, Error>(
    query.queryKey,
    query.queryFn,
    false,
    options || {}
  );
};

export const useCoPilotAskMutation = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();

  return useMutation<
    CoPilotAnswer,
    Error,
    { ticker: string; question: string; sessionId?: string | null; newSession?: boolean }
  >({
    mutationFn: async ({ ticker, question, sessionId, newSession }) => {
      if (!apiClient) throw new Error('API Client is not ready');
      return askCoPilot(apiClient, ticker, question, sessionId, newSession);
    },
    onSuccess: (_, variables) => {
      // Invalidate list of sessions so they refresh
      queryClient.invalidateQueries({ queryKey: ['digital-twin', 'sessions'] });
      if (variables.sessionId) {
        queryClient.invalidateQueries({
          queryKey: ['digital-twin', 'session-history', variables.sessionId],
        });
      }
    },
  });
};

export const useCreateCoPilotSessionMutation = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();

  return useMutation<CoPilotSession, Error, { defaultTicker: string; title?: string }>({
    mutationFn: async ({ defaultTicker, title }) => {
      if (!apiClient) throw new Error('API Client is not ready');
      return createCoPilotSession(apiClient, defaultTicker, title);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['digital-twin', 'sessions'] });
    },
  });
};

export const useUpdateCoPilotSessionMutation = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();

  return useMutation<CoPilotSession, Error, { id: string; title?: string; status?: string }>({
    mutationFn: async ({ id, title, status }) => {
      if (!apiClient) throw new Error('API Client is not ready');
      return updateCoPilotSession(apiClient, id, { title, status });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['digital-twin', 'sessions'] });
      queryClient.invalidateQueries({
        queryKey: ['digital-twin', 'session-history', variables.id],
      });
    },
  });
};

export const useDeleteCoPilotSessionMutation = () => {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      if (!apiClient) throw new Error('API Client is not ready');
      await deleteCoPilotSession(apiClient, id);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['digital-twin', 'sessions'] });
      queryClient.removeQueries({ queryKey: ['digital-twin', 'session-history', id] });
    },
  });
};

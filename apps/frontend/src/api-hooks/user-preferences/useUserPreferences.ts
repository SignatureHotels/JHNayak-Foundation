import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import {
  getUserPreferences,
  updateUserPreferences,
} from '../../api/user-preferences';
import { useState, useEffect, useCallback, useRef } from 'react';

export const USER_PREFERENCES_QUERY_KEYS = {
  all: () => ['user-preferences'] as const,
  byPage: (pageKey: string) => ['user-preferences', pageKey] as const,
};

export function useUserPreferences(
  pageKey: string,
  defaultPreferences: Record<string, unknown> = {}
) {
  const apiClient = useApiClient();
  const queryClient = useQueryClient();
  const defaultPreferencesRef = useRef(defaultPreferences);

  // Fetch preferences
  const query = useQuery({
    queryKey: USER_PREFERENCES_QUERY_KEYS.byPage(pageKey),
    queryFn: () => getUserPreferences(apiClient, pageKey),
  });

  // Local preferences state to enable instant UI updates
  const [localPrefs, setLocalPrefs] = useState<Record<string, unknown>>(
    defaultPreferencesRef.current
  );
  const [serverPrefsSynced, setServerPrefsSynced] = useState(false);

  // Sync local state when query finishes loading
  useEffect(() => {
    setServerPrefsSynced(false);
  }, [pageKey]);

  useEffect(() => {
    if (query.isSuccess) {
      setLocalPrefs(
        query.data?.success
          ? query.data.preferences || {}
          : defaultPreferencesRef.current
      );
      setServerPrefsSynced(true);
      return;
    }

    if (query.isError) {
      setLocalPrefs(defaultPreferencesRef.current);
      setServerPrefsSynced(true);
    }
  }, [query.data, query.isError, query.isSuccess]);

  // Mutation to save preferences to database
  const mutation = useMutation({
    mutationFn: (newPrefs: Record<string, unknown>) =>
      updateUserPreferences(apiClient, pageKey, newPrefs),
    onSuccess: (data, savedPrefs) => {
      if (data.success) {
        queryClient.setQueryData(USER_PREFERENCES_QUERY_KEYS.byPage(pageKey), {
          success: true,
          preferences: savedPrefs,
        });
      }
    },
  });

  // Debouncing logic using useRef to keep track of the timer
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Function to save preferences with debouncing
  const savePreferencesDebounced = useCallback(
    (newPrefs: Record<string, unknown>) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        mutation.mutate(newPrefs);
      }, 1000); // 1 second debounce
    },
    [mutation]
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Update preference helper
  const setPreference = useCallback(
    (key: string, value: unknown) => {
      setLocalPrefs((prev) => {
        const updated = { ...prev, [key]: value };
        savePreferencesDebounced(updated);
        return updated;
      });
    },
    [savePreferencesDebounced]
  );

  // Bulk update preference helper
  const setPreferencesBulk = useCallback(
    (newPrefs: Record<string, unknown>) => {
      setLocalPrefs((prev) => {
        const updated = { ...prev, ...newPrefs };
        savePreferencesDebounced(updated);
        return updated;
      });
    },
    [savePreferencesDebounced]
  );

  return {
    preferences: localPrefs,
    isLoading: query.isLoading || !serverPrefsSynced,
    isSaving: mutation.isPending,
    setPreference,
    setPreferencesBulk,
    refetch: query.refetch,
  };
}

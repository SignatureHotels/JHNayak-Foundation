import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { QuarterlyReportGroup } from '../../app/transripts/utils/types';
import {
  getDocumentPathFromGroup,
  isDocumentOnlyGroup,
} from '../../app/transripts/utils/transcriptGroups';
import { checkTranscriptDocumentExists } from '../../app/transripts/utils/validateTranscriptDocument';
import { TRANSCRIPTS_QUERY_KEYS } from '../../api/transcripts/query-constants';
import { useApiClient } from '../../providers/ApiClientProvider';

/** Cache S3 existence checks — safe to keep; speeds revisits and ticker switches. */
const DOCUMENT_EXISTS_STALE_MS = 10 * 60 * 1000;

/**
 * Hides DOCUMENT transcript cards only after S3 confirms the PDF is missing.
 * Cards stay visible while checks run so the page does not block on HeadObject calls.
 */
export const useFilteredTranscriptGroups = (groups: QuarterlyReportGroup[]) => {
  const apiClient = useApiClient();

  const uniqueDocumentPaths = useMemo(() => {
    const paths = new Set<string>();
    for (const group of groups) {
      if (!isDocumentOnlyGroup(group)) {
        continue;
      }
      const path = getDocumentPathFromGroup(group);
      if (path) {
        paths.add(path);
      }
    }
    return Array.from(paths);
  }, [groups]);

  const existenceQueries = useQueries({
    queries: uniqueDocumentPaths.map((documentPath) => ({
      queryKey: TRANSCRIPTS_QUERY_KEYS.DOCUMENT_EXISTS(documentPath),
      queryFn: () => checkTranscriptDocumentExists(apiClient!, documentPath),
      enabled: !!apiClient,
      staleTime: DOCUMENT_EXISTS_STALE_MS,
      retry: false,
    })),
  });

  const isCheckingDocuments = existenceQueries.some(
    (query) => query.isLoading || query.isFetching
  );

  const pathExistsMap = useMemo(() => {
    const map = new Map<string, boolean>();
    uniqueDocumentPaths.forEach((path, index) => {
      const query = existenceQueries[index];
      if (query?.isSuccess) {
        map.set(path, query.data === true);
      } else if (query?.isError) {
        map.set(path, false);
      }
    });
    return map;
  }, [uniqueDocumentPaths, existenceQueries]);

  const visibleGroups = useMemo(() => {
    return groups.filter((group) => {
      if (!isDocumentOnlyGroup(group)) {
        return true;
      }

      const documentPath = getDocumentPathFromGroup(group);
      if (!documentPath) {
        return false;
      }

      const exists = pathExistsMap.get(documentPath);
      // Still checking — keep card visible so the list is not empty while S3 validates.
      if (exists === undefined) {
        return true;
      }

      return exists;
    });
  }, [groups, pathExistsMap]);

  return { visibleGroups, isCheckingDocuments };
};

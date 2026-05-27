import { useMemo } from 'react';
import { QuarterlyReportGroup } from '../../app/transripts/utils/types';

/**
 * Keeps transcript grouping cheap on first load.
 * Document cards open the DB-backed summary first, so PDF validation is deferred
 * until a user explicitly switches a document card to PDF.
 */
export const useFilteredTranscriptGroups = (groups: QuarterlyReportGroup[]) => {
  const visibleGroups = useMemo(() => {
    return groups;
  }, [groups]);

  return { visibleGroups, isCheckingDocuments: false };
};

import { QuarterlyReportGroup } from './types';

export const isDocumentOnlyGroup = (group: QuarterlyReportGroup): boolean =>
  group.reports.length === 1 && group.reports[0].transcript_type?.toUpperCase() === 'DOCUMENT';

export const getDocumentPathFromGroup = (group: QuarterlyReportGroup): string | null => {
  if (!isDocumentOnlyGroup(group)) {
    return null;
  }
  const path = group.reports[0].document_url?.trim();
  return path || null;
};

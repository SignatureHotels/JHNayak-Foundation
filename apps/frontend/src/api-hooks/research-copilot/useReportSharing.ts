import { ReportSharing } from '@ef-workspace/shared-utility';
import { researchCopilotQueries } from '../../api/research-copilot';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useReportSharing = (reportId: number) => {
    const query = researchCopilotQueries.reportSharing(reportId);
    return useApiQuery<ReportSharing[]>(query.queryKey, query.queryFn, false, {
        enabled: !!reportId,
    });
};

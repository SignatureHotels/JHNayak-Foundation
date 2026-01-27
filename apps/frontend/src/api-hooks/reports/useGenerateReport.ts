import { useMutation } from '@tanstack/react-query';
import { REPORTS_QUERY_KEYS } from '../../api/reports';
import { generateReport, getJobIdStatus } from '../../api/reports/reports';
import { useApiQuery } from '../../hooks/useApiQuery';
import { useApiClient } from '../../providers/ApiClientProvider';

/**
 * Hook to trigger report generation for a stock.
 */
export const useGenerateReport = () => {
    const apiClient = useApiClient();

    return useMutation({
        mutationFn: async ({
            stockId,
            forceRefresh,
            reportDate,
        }: {
            stockId: number;
            forceRefresh?: boolean;
            reportDate?: string;
        }) => {
            if (!apiClient) {
                throw new Error('API client cannot be empty');
            }
            return generateReport(apiClient, stockId, forceRefresh, reportDate);
        },
    });
};

/**
 * Hook to poll for report generation job status.
 */
export const useReportJobStatus = (jobId: string, enabled = false) => {
    return useApiQuery<{ status: string; message?: string }>(
        REPORTS_QUERY_KEYS.JOB_STATUS(jobId),
        (apiClient) => getJobIdStatus(apiClient, jobId),
        false,
        {
            enabled: !!jobId && enabled,
            refetchInterval: (query: any) => {
                const data = query.state.data as { status: string } | undefined;
                // Poll every 3 seconds if status is 'pending' or 'processing'
                if (data?.status === 'pending' || data?.status === 'processing') {
                    return 3000;
                }
                return false;
            },
            staleTime: 0,
        }
    );
};

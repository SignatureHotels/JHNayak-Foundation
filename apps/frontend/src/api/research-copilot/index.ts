import { AxiosInstance } from 'axios';
import {
    getCompanyExecutiveSummary,
    getPromptSuggestions,
    getCompanyGrowthHistory,
    getUserPrompts,
    getResearchReports,
    getReportSharing,
    getStockReportPdf,
} from './research-copilot';

export { getStockReportPdf };
import { RESEARCH_COPILOT_QUERY_KEYS } from './query-constants';

export const researchCopilotQueries = {
    executiveSummary: (stockId: number) => ({
        queryKey: RESEARCH_COPILOT_QUERY_KEYS.EXECUTIVE_SUMMARY(stockId),
        queryFn: (apiClient: AxiosInstance) =>
            getCompanyExecutiveSummary(apiClient, stockId),
    }),
    promptSuggestions: (stockId: number) => ({
        queryKey: RESEARCH_COPILOT_QUERY_KEYS.PROMPT_SUGGESTIONS(stockId),
        queryFn: (apiClient: AxiosInstance) =>
            getPromptSuggestions(apiClient, stockId),
    }),
    growthHistory: (stockId: number) => ({
        queryKey: RESEARCH_COPILOT_QUERY_KEYS.GROWTH_HISTORY(stockId),
        queryFn: (apiClient: AxiosInstance) =>
            getCompanyGrowthHistory(apiClient, stockId),
    }),
    userPrompts: (stockId: number) => ({
        queryKey: RESEARCH_COPILOT_QUERY_KEYS.USER_PROMPTS(stockId),
        queryFn: (apiClient: AxiosInstance) => getUserPrompts(apiClient, stockId),
    }),
    researchReports: (promptId: number) => ({
        queryKey: RESEARCH_COPILOT_QUERY_KEYS.RESEARCH_REPORTS(promptId),
        queryFn: (apiClient: AxiosInstance) =>
            getResearchReports(apiClient, promptId),
    }),
    reportSharing: (reportId: number) => ({
        queryKey: RESEARCH_COPILOT_QUERY_KEYS.REPORT_SHARING(reportId),
        queryFn: (apiClient: AxiosInstance) =>
            getReportSharing(apiClient, reportId),
    }),
};

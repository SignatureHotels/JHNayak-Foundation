import { AxiosInstance } from 'axios';
import {
    CompanyExecutiveSummary,
    PromptSuggestion,
    CompanyGrowthHistory,
    UserPrompt,
    ResearchReport,
    ReportSharing,
} from '@ef-workspace/shared-utility';

export const getCompanyExecutiveSummary = async (
    apiClient: AxiosInstance,
    stockId: number
): Promise<CompanyExecutiveSummary[]> => {
    const response = await apiClient.get<CompanyExecutiveSummary[]>(
        `/research-copilot/executive-summary/${stockId}`
    );
    return response.data;
};

export const getPromptSuggestions = async (
    apiClient: AxiosInstance,
    stockId: number
): Promise<PromptSuggestion[]> => {
    const response = await apiClient.get<PromptSuggestion[]>(
        `/research-copilot/prompt-suggestions/${stockId}`
    );
    return response.data;
};

export const getCompanyGrowthHistory = async (
    apiClient: AxiosInstance,
    stockId: number
): Promise<CompanyGrowthHistory[]> => {
    const response = await apiClient.get<CompanyGrowthHistory[]>(
        `/research-copilot/growth-history/${stockId}`
    );
    return response.data;
};

export const getUserPrompts = async (
    apiClient: AxiosInstance,
    stockId: number
): Promise<UserPrompt[]> => {
    const response = await apiClient.get<UserPrompt[]>(
        `/research-copilot/user-prompts/${stockId}`
    );
    return response.data;
};

export const getResearchReports = async (
    apiClient: AxiosInstance,
    promptId: number
): Promise<ResearchReport[]> => {
    const response = await apiClient.get<ResearchReport[]>(
        `/research-copilot/reports/${promptId}`
    );
    return response.data;
};

export const getReportSharing = async (
    apiClient: AxiosInstance,
    reportId: number
): Promise<ReportSharing[]> => {
    const response = await apiClient.get<ReportSharing[]>(
        `/research-copilot/report-sharing/${reportId}`
    );
    return response.data;
};

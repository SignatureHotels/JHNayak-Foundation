import { AxiosInstance } from 'axios';
import {
    CompanyExecutiveSummary,
    PromptSuggestion,
    CompanyGrowthHistory,
    UserPrompt,
    ResearchReport,
    ReportSharing,
    ChatRequestPayload,
    ChatResponse,
} from '@ef-workspace/shared-utility';



export const getCompanyExecutiveSummary = async (
    apiClient: AxiosInstance,
    stockId: number
): Promise<CompanyExecutiveSummary[]> => {
    const response = await apiClient.get<CompanyExecutiveSummary[]>(
        `/api/research-copilot/executive-summary/${stockId}`
    );
    return response.data;
};

export const getPromptSuggestions = async (
    apiClient: AxiosInstance,
    stockId: number
): Promise<PromptSuggestion[]> => {
    const response = await apiClient.get<PromptSuggestion[]>(
        `/api/research-copilot/prompt-suggestions/${stockId}`
    );
    return response.data;
};

export const getCompanyGrowthHistory = async (
    apiClient: AxiosInstance,
    stockId: number
): Promise<CompanyGrowthHistory[]> => {
    const response = await apiClient.get<CompanyGrowthHistory[]>(
        `/api/research-copilot/growth-history/${stockId}`
    );
    return response.data;
};

export const getUserPrompts = async (
    apiClient: AxiosInstance,
    stockId: number
): Promise<UserPrompt[]> => {
    const response = await apiClient.get<UserPrompt[]>(
        `/api/research-copilot/user-prompts/${stockId}`
    );
    return response.data;
};

export const getResearchReports = async (
    apiClient: AxiosInstance,
    promptId: number
): Promise<ResearchReport[]> => {
    const response = await apiClient.get<ResearchReport[]>(
        `/api/research-copilot/reports/${promptId}`
    );
    return response.data;
};

export const getReportSharing = async (
    apiClient: AxiosInstance,
    reportId: number
): Promise<ReportSharing[]> => {
    const response = await apiClient.get<ReportSharing[]>(
        `/api/research-copilot/report-sharing/${reportId}`
    );
    return response.data;
};

export const postGlobalChat = async (
    apiClient: AxiosInstance,
    payload: ChatRequestPayload
): Promise<ChatResponse> => {
    const response = await apiClient.post<ChatResponse>(
        `/api/ai-integration/chat/global`,
        payload
    );
    return response.data;
};

export const postStockChat = async (
    apiClient: AxiosInstance,
    stockId: number,
    payload: ChatRequestPayload
): Promise<ChatResponse> => {
    const response = await apiClient.post<ChatResponse>(
        `/api/ai-integration/chat/stock/${stockId}`,
        payload
    );
    return response.data;
};

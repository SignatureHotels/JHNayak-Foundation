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

// Unified Stream Chat
export const streamResearchChat = async (
    baseUrl: string, // pass base url from client
    payload: ChatRequestPayload,
    onChunk: (chunk: Partial<ChatResponse>) => void,
    token?: string | null
): Promise<void> => {
    // Strip trailing slash if present
    const rootUrl = baseUrl.replace(/\/api\/v1\/?$/, '');
    const url = `${rootUrl}/ai-integration/chat/stream`;

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error('Response body is null');

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            // Keep the last line in the buffer if it's incomplete
            buffer = lines.pop() || '';

            for (const line of lines) {
                if (line.trim().startsWith('data: ')) {
                    const dataStr = line.replace('data: ', '').trim();
                    if (dataStr === '[DONE]') return;

                    try {
                        const parsed = JSON.parse(dataStr);
                        onChunk(parsed);
                    } catch (e) {
                        console.warn('Failed to parse SSE chunk', e);
                    }
                }
            }
        }
    } catch (error) {
        console.error('Stream Error:', error);
        throw error;
    }
};

// Authenticated PDF fetching
export const getStockReportPdf = async (
    apiClient: AxiosInstance,
    stockId: number,
    date: string
): Promise<Blob> => {
    const response = await apiClient.get(
        `/research-copilot/get-report`,
        {
            params: { stockId, date },
            responseType: 'blob',
        }
    );
    return response.data;
};

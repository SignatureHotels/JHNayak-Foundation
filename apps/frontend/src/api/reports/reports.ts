import { AxiosInstance } from 'axios';
import { CompanyReport, CompanyReportSection } from '@ef-workspace/shared-utility';

export const getCompanyReports = async (
    apiClient: AxiosInstance,
    ticker: string,
    reportType?: string,
    fiscalYear?: number
) => {
    const { data } = await apiClient.get<CompanyReport[]>(`/reports/${ticker}`, {
        params: { report_type: reportType, fiscal_year: fiscalYear },
    });
    return data;
};

export const getCompanyReportSections = async (
    apiClient: AxiosInstance,
    reportId: number
) => {
    const { data } = await apiClient.get<CompanyReportSection[]>(
        `/reports/sections/${reportId}`
    );
    return data;
};

export const generateReport = async (
    apiClient: AxiosInstance,
    stockId: number,
    forceRefresh?: boolean,
    reportDate?: string
) => {
    const { data } = await apiClient.post<{ job_id: string; status: string; message: string; websocket_url: string }>(
        '/reports/generate',
        { stock_id: stockId, force_refresh: forceRefresh, report_date: reportDate },
        { timeout: 300000 } // Wait up to 5 minutes for synchronous Lambda processing
    );
    return data;
};

export const getJobIdStatus = async (
    apiClient: AxiosInstance,
    jobId: string
) => {
    const { data } = await apiClient.get<any>(`/reports/job/${jobId}`);
    return data;
};

export const getPdfUrl = async (
    apiClient: AxiosInstance,
    path: string
) => {
    const { data } = await apiClient.get<{ pdf_url: string }>('/reports/pdf-url', {
        params: { path, t: Date.now() },
    });
    return data;
};

export const deleteReport = async (
    apiClient: AxiosInstance,
    reportId: number
) => {
    const { data } = await apiClient.delete<{ success: boolean }>(`/reports/${reportId}`);
    return data;
};

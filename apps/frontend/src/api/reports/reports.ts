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

export const getPdfUrl = async (
    apiClient: AxiosInstance,
    path: string
) => {
    const { data } = await apiClient.get<{ pdf_url: string }>('/reports/pdf-url', {
        params: { path, t: Date.now() },
    });
    return data;
};

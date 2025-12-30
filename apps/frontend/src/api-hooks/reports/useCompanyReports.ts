import { REPORTS_QUERY_KEYS } from '../../api/reports';
import { getCompanyReports, getCompanyReportSections, getPdfUrl } from '../../api/reports/reports';
import { useApiQuery } from '../../hooks/useApiQuery';
import { CompanyReport, CompanyReportSection } from '@ef-workspace/shared-utility';

export const useCompanyReports = (
    ticker: string,
    reportType?: string,
    fiscalYear?: number,
    enabled = true
) => {
    return useApiQuery<CompanyReport[]>(
        REPORTS_QUERY_KEYS.REPORTS(ticker, reportType, fiscalYear),
        (apiClient) => getCompanyReports(apiClient, ticker, reportType, fiscalYear),
        false,
        {
            enabled: !!ticker && enabled,
            staleTime: 5 * 60 * 1000,
        }
    );
};

export const useCompanyReportSections = (
    reportId: number,
    enabled = true
) => {
    return useApiQuery<CompanyReportSection[]>(
        REPORTS_QUERY_KEYS.REPORT_SECTIONS(reportId),
        (apiClient) => getCompanyReportSections(apiClient, reportId),
        false,
        {
            enabled: !!reportId && enabled,
            staleTime: 5 * 60 * 1000,
        }
    );
};

export const useReportPdfUrl = (
    path: string,
    enabled = true
) => {
    return useApiQuery<{ pdf_url: string }>(
        REPORTS_QUERY_KEYS.PDF_URL(path),
        (apiClient) => getPdfUrl(apiClient, path),
        false,
        {
            enabled: !!path && enabled,
            staleTime: 0, // Force fresh signature every time we re-request
        }
    );
};

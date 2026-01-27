export const REPORTS_QUERY_KEYS = {
    REPORTS: (ticker: string, reportType?: string, fiscalYear?: number) => ['reports', ticker, reportType, fiscalYear] as const,
    REPORT_SECTIONS: (reportId: number) => ['report-sections', reportId] as const,
    PDF_URL: (path: string) => ['report-pdf-url', path] as const,
    JOB_STATUS: (jobId: string) => ['report-job-status', jobId] as const,
};

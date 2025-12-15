export const RESEARCH_COPILOT_QUERY_KEYS = {
    EXECUTIVE_SUMMARY: (stockId: number) => [
        'research-copilot',
        'executive-summary',
        stockId,
    ],
    PROMPT_SUGGESTIONS: (stockId: number) => [
        'research-copilot',
        'prompt-suggestions',
        stockId,
    ],
    GROWTH_HISTORY: (stockId: number) => [
        'research-copilot',
        'growth-history',
        stockId,
    ],
    USER_PROMPTS: (stockId: number) => [
        'research-copilot',
        'user-prompts',
        stockId,
    ],
    RESEARCH_REPORTS: (promptId: number) => [
        'research-copilot',
        'reports',
        promptId,
    ],
    REPORT_SHARING: (reportId: number) => [
        'research-copilot',
        'report-sharing',
        reportId,
    ],
};

import { FromSchema } from 'json-schema-to-ts';

export const CompanyExecutiveSummarySchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        summary_id: { type: 'integer' },
        stock_id: { type: 'integer' },
        fiscal_year: { type: 'string' },
        total_revenue: { type: 'number' },
        gross_profit: { type: 'number' },
        operating_income: { type: 'number' },
        net_income: { type: 'number' },
        narrative: { type: 'string' },
        created_at: { type: 'string' },
    },
} as const;

export type CompanyExecutiveSummary = FromSchema<
    typeof CompanyExecutiveSummarySchema
>;

export const PromptSuggestionSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        suggestion_id: { type: 'integer' },
        stock_id: { type: 'integer' },
        suggested_prompt: { type: 'string' },
        generated_by: { type: 'string' },
        created_at: { type: 'string' },
    },
} as const;

export type PromptSuggestion = FromSchema<typeof PromptSuggestionSchema>;

export const CompanyGrowthHistorySchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        growth_id: { type: 'integer' },
        stock_id: { type: 'integer' },
        fiscal_year: { type: 'string' },
        growth_value: { type: 'number' },
        metric_type: { type: 'string' },
        created_at: { type: 'string' },
    },
} as const;

export type CompanyGrowthHistory = FromSchema<
    typeof CompanyGrowthHistorySchema
>;

export const UserPromptSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        prompt_id: { type: 'integer' },
        stock_id: { type: 'integer' },
        user_id: { type: 'string' },
        prompt_text: { type: 'string' },
        last_updated_at: { type: 'string' },
    },
} as const;

export type UserPrompt = FromSchema<typeof UserPromptSchema>;

export const ResearchReportSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        report_id: { type: 'integer' },
        prompt_id: { type: 'integer' },
        report_text: { type: 'string' },
        generated_by: { type: 'string' },
        download_url: { type: 'string' },
        created_at: { type: 'string' },
    },
} as const;

export type ResearchReport = FromSchema<typeof ResearchReportSchema>;

export const ReportSharingSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        share_id: { type: 'integer' },
        report_id: { type: 'integer' },
        shared_with: { type: 'string' },
        share_date: { type: 'string' },
        share_method: { type: 'string' },
    },
} as const;

export type ReportSharing = FromSchema<typeof ReportSharingSchema>;

// Chat Types
export interface ChatRequestPayload {
    question: string;
    stock_id?: number;
    username?: string;
    session_id?: string;
    chat_time?: string;
    chatbot_mode?: string;
}

export interface ChatResponse {
    answer: string;
    sources?: string[];
    source_urls?: string[];
    main_source_urls?: string[];
    stock_id?: number;
    causality_analysis?: string;
    chat_data_filename?: string;
    sentiment_analysis?: any;
}

// Comment Type for Chatroom Listening Integration
export interface StockComment {
    message_id: string;
    text: string;
    text_en?: string;
    content?: string;
    source?: string;
    source_name?: string;
    source_url?: string;
    main_source_url?: string;
    platform?: string;
    similarity?: number;
    similarity_score?: number;
    relevance_score?: number;
    [key: string]: any;
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
    sources?: string[];
    main_source_urls?: string[];
    relatedComments?: StockComment[];
    csvDownloadLink?: string;
    causality_analysis?: string;
    chat_data_filename?: string;
}

export interface StockCopilotChatHistory extends Record<string, any> {
    chat_id: string;
    user_id: string;
    session_id: string;
    conversation: any; // JSONB
    stock_id: number;
    message_time: string;
    context?: any;
    metadata?: any;
}

export interface PortfolioCopilotChatHistory extends Record<string, any> {
    chat_id: string;
    user_id: string;
    session_id: string;
    conversation: any; // JSONB
    message_time: string;
    context?: any;
    metadata?: any;
}

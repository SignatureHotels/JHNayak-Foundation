import { FromSchema } from 'json-schema-to-ts';

export const CompanyTranscriptSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        transcript_id: { type: 'integer' },
        stock_id: { type: 'integer' },
        title: { type: 'string' },
        quarter: { type: 'string' },
        fiscal_year: { type: 'integer' },
        call_date: { type: 'string' },
        duration: { type: 'string' }, // interval is typically string in JSON
        transcript_type: { type: 'string' }, // varchar(50)
        audio_url: { type: 'string' },
        document_url: { type: 'string' },
        ai_model_name: { type: 'string' },
        created_at: { type: 'string' },
        ticker: { type: 'string' },
        company_name: { type: 'string' },
        exchange: { type: 'string' },
        sector: { type: 'string' },
        currency_code: { type: 'string' },
        country: { type: 'string' },
    },
} as const;

export type CompanyTranscript = FromSchema<typeof CompanyTranscriptSchema>;
export const CompanyTranscriptSectionSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        transcript_id: { type: 'integer' },
        stock_id: { type: 'integer' },
        title: { type: 'string' },
        quarter: { type: 'string' },
        fiscal_year: { type: 'integer' },
        call_date: { type: 'string' },
        duration: { type: 'string' },
        transcript_type: { type: 'string' },
        audio_url: { type: 'string' },
        document_url: { type: 'string' },
        ai_model_name: { type: 'string' },
        created_at: { type: 'string' },
        section_id: { type: 'integer' },
        section_title: { type: 'string' },
        content: { type: 'string' },
        display_order: { type: 'integer' },
    },
} as const;

export type CompanyTranscriptSection = FromSchema<typeof CompanyTranscriptSectionSchema>;

export const MarketIndexesSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        index_id: { type: 'integer' },
        index_name: { type: 'string' },
        change_percent: { type: 'number' },
        recorded_at: { type: 'string' },
    },
} as const;

export type MarketIndexes = FromSchema<typeof MarketIndexesSchema>;

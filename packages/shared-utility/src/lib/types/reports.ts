import { FromSchema } from 'json-schema-to-ts';

export const CompanyReportSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        report_id: { type: ['number', 'null'] },
        stock_id: { type: ['number', 'null'] },
        report_type: { type: ['string', 'null'] },
        report_title: { type: ['string', 'null'] },
        fiscal_year: { type: ['number', 'null'] },
        file_url: { type: ['string', 'null'] },
        preview_image_url: { type: ['string', 'null'] },
        page_count: { type: ['number', 'null'] },
        ai_model_name: { type: ['string', 'null'] },
        ai_confidence_score: { type: ['number', 'null'] },
        created_at: { type: ['string', 'null'] },
    },
} as const;

export type CompanyReport = FromSchema<typeof CompanyReportSchema>;

export const CompanyReportSectionSchema = {
    type: 'object',
    additionalProperties: false,
    properties: {
        report_id: { type: ['integer', 'null'] },
        stock_id: { type: ['integer', 'null'] },
        report_type: { type: ['string', 'null'] },
        report_title: { type: ['string', 'null'] },
        fiscal_year: { type: ['integer', 'null'] },
        file_url: { type: ['string', 'null'] },
        preview_image_url: { type: ['string', 'null'] },
        page_count: { type: ['integer', 'null'] },
        ai_model_name: { type: ['string', 'null'] },
        ai_confidence_score: { type: ['number', 'null'] },
        created_at: { type: ['string', 'null'] },
        section_id: { type: ['integer', 'null'] },
        section_title: { type: ['string', 'null'] },
        content: { type: ['string', 'null'] },
        display_order: { type: ['integer', 'null'] },
    },
} as const;

export type CompanyReportSection = FromSchema<typeof CompanyReportSectionSchema>;

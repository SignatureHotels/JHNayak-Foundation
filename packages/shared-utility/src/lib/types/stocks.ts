import { FromSchema, JSONSchema } from 'json-schema-to-ts';

export const StockSchema: JSONSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    stock_id: {
      type: 'integer',
    },
    ticker: {
      type: 'string',
      minLength: 1,
    },
    exchange: {
      type: 'string',
      minLength: 1,
    },
    company_name: {
      type: 'string',
      minLength: 1,
    },
    sector: {
      type: 'string',
      minLength: 1,
    },
    currencyCode: {
      type: 'string',
    },
    country: {
      type: 'string',
    },
    market_cap_category_name: {
      type: 'string',
    },
    logo_url: {
      type: 'string',
      format: 'uri',
      nullable: true,
    },
    created_at: {
      type: 'string',
    },
  },
};

export type Stock = FromSchema<typeof StockSchema>;

export const SCHEMA_NAMES = {
  INGEST_DB: 'ingest_db',
  SEMANTIC_DB: 'semantic_db',
  TRANSFORM_DB: 'transform_db',
};

export const TABLE_NAMES = {
  [SCHEMA_NAMES.INGEST_DB]: {
    STOCKS: `${SCHEMA_NAMES.INGEST_DB}.stocks`,
    PORTFOLIO: `${SCHEMA_NAMES.INGEST_DB}.portfolio`,
    PORTFOLIO_STOCKS: `${SCHEMA_NAMES.INGEST_DB}.portfolio_stocks`,
  },
};

export const VIEW_NAMES = {
  [SCHEMA_NAMES.SEMANTIC_DB]: {
    VW_STOCK_DETAILS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stock_details`,
    VW_SECTORWISE_PORTFOLIO_STOCKS_ALLOCATION: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_sectorwise_portfolio_stocks_allocation`,
    VW_PORTFOLIO_STOCKS_MARKET_NEWS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_portfolio_stocks_market_news`,
  },
};

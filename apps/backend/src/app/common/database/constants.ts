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
    VW_PORTFOLIO_STOCKS_MARKET_ALERTS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_portfolio_stocks_market_alerts`,
    VW_PORTFOLIO_STOCKS_UPCOMING_EARNINGS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_portfolio_stocks_upcoming_earnings`,
    VW_PORTFOLIO_BENCHMARK_DRAWDOWN_VALUE_TREND: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_portfolio_benchmark_drawdown_value_trend`,
    VW_PORTFOLIO_STOCKS_DETAILS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_portfolio_stocks_details`,
    VW_PORTFOLIO_SUMMARY: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_portfolio_summary`,
    VW_PORTFOLIO_AI_ANALYSIS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_portfolio_ai_analysis`,
    VW_PORTFOLIO_STOCKS_EVENTS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_portfolio_stocks_events`,
    VW_STOCKS_METRICS_DETAILS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stocks_metrics_details`,
    VW_INDUSTRY_AVERAGE_METRIC_VALUES: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_industry_average_metric_values`,
    VW_STOCKS_CHATROOM_FILTERS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stocks_chatroom_filters`,
    VW_STOCKS_SENTIMENT_ANALYSIS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stocks_sentiment_analysis`,
    VW_STOCKS_PRICE_DATA_HISTORY: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stocks_price_data_history`,
    VW_STOCKS_WORD_CLOUD_METRICS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stocks_word_cloud_metrics`,
    VW_CHATROOM_STOCKS_NEWS_ALERTS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_chatroom_stocks_news_alerts`,
    VW_CHATROOM_AI_CHAT_INTERACTIONS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_chatroom_ai_chat_interactions`,
    VW_CHATROOM_STOCKS_NEWS_CHAT: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_chatroom_stocks_news_chat`,
    VW_STOCKS_FUNDAMENTALS_VALUATION: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stocks_fundamentals_valuation`,
    VW_STOCKS_FUNDAMENTALS_CASHFLOW: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stocks_fundamentals_cashflow`,
    VW_STOCKS_FUNDAMENTALS_MARGIN_GROWTH: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stocks_fundamentals_margin_growth`,
    VW_STOCKS_FUNDAMENTALS_BALANCE: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stocks_fundamentals_balance`,
    VW_STOCKS_PRICE_TREND_ANALYSIS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stocks_price_trend_analysis`,
    VW_STOCKS_VALUATION_TREND_ANALYSIS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stocks_valuation_trend_analysis`,
    VW_STOCKS_REVENUE_TREND_ANALYSIS: `${SCHEMA_NAMES.SEMANTIC_DB}.vw_stocks_revenue_trend_analysis`,
  },
};

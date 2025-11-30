export const PORTFOLIO_QUERY_KEYS = {
  PORTFOLIO_NEWS: (portfolioId: number) => ['portfolio', 'news', portfolioId],
  PORTFOLIO_SECTOR_WISE_ALLOCATION: (portfolioId: number) => [
    'portfolio',
    'sector-wise-allocation',
    portfolioId,
  ],
};

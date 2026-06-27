import { useQuery } from '@tanstack/react-query';
import { useApiClient } from '../../providers/ApiClientProvider';
import {
  getPortfolioHoldingsIdentifiers,
} from '../../api/portfolio/portfolio';

export type PortfolioHoldingIdentifier = {
  ticker: string;
  canonical_ticker: string | null;
};

export const usePortfolioHoldingsIdentifiers = (
  portfolioId: number | null | undefined,
  enabled: boolean
) => {
  const apiClient = useApiClient();

  return useQuery({
    queryKey: ['portfolio', 'holdings-identifiers', portfolioId],
    queryFn: () => {
      if (!portfolioId) {
        throw new Error('portfolioId is required');
      }
      return getPortfolioHoldingsIdentifiers(apiClient, portfolioId);
    },
    enabled: !!apiClient && !!portfolioId && enabled,
  });
};

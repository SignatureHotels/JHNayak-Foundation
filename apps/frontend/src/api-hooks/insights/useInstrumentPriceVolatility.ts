import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';
import { InstrumentPriceVolatility } from '@ef-workspace/shared-utility';

export const useInstrumentPriceVolatility = (
  instrumentId: number,
  period?: string,
  enabled = true
) => {
  const query = insightsQueries.instrumentPriceVolatility(instrumentId, period);
  return useApiQuery<InstrumentPriceVolatility[]>(
    query.queryKey,
    query.queryFn,
    false,
    {
      enabled: Boolean(instrumentId) && enabled,
      staleTime: 5 * 60_000,
    }
  );
};



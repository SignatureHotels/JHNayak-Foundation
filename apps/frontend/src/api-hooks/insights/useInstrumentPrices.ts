import { InstrumentPrices } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useInstrumentPrices = (
  instrumentId: number,
  enabled = true
) => {
  const query = insightsQueries.instrumentPrices(instrumentId);
  return useApiQuery<InstrumentPrices[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled: !!instrumentId && enabled,
    }
  );
};


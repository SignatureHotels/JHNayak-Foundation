import { InstrumentCorrelationMatrixLatest } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useInstrumentCorrelationMatrixLatest = (
  enabled = true,
  ticker?: string
) => {
  const query = insightsQueries.instrumentCorrelationMatrixLatest(ticker);
  return useApiQuery<InstrumentCorrelationMatrixLatest[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled,
    }
  );
};


import { InstrumentCorrelationMatrixLatest } from '@ef-workspace/shared-utility';
import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';

export const useInstrumentCorrelationMatrixLatest = (enabled = true) => {
  const query = insightsQueries.instrumentCorrelationMatrixLatest();
  return useApiQuery<InstrumentCorrelationMatrixLatest[]>(
    query.queryKey,
    query.queryFn,
    true,
    {
      enabled,
    }
  );
};


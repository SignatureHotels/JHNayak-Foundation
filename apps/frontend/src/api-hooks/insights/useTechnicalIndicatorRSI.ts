import { insightsQueries } from '../../api/insights';
import { useApiQuery } from '../../hooks/useApiQuery';
import { RSIDataRecord } from '../../api/insights/insights';

export const useTechnicalIndicatorRSI = (
    symbol: string,
    timeframe = '1min',
    period = 14,
    enabled = true
) => {
    const query = insightsQueries.technicalIndicatorRSI(symbol, timeframe, period);
    return useApiQuery<RSIDataRecord[]>(
        query.queryKey,
        query.queryFn,
        false,
        {
            enabled: !!symbol && enabled,
            refetchInterval: 60_000, // 1 minute polling
            refetchIntervalInBackground: true,
            staleTime: 5 * 60 * 1000,
        }
    );
};

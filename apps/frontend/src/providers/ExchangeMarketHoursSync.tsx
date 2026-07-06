import { useEffect } from 'react';
import { useExchangeMarketHours } from '../api-hooks/insights/useExchangeMarketHours';
import { setFmpMarketHours } from '../app/portfolio/utils/fmpMarketHours';

/** Hydrates module-level FMP market hours for session polling decisions. */
export function ExchangeMarketHoursSync() {
  const { data } = useExchangeMarketHours();

  useEffect(() => {
    setFmpMarketHours(data ?? null);
    return () => setFmpMarketHours(null);
  }, [data]);

  return null;
}

import { AxiosInstance } from 'axios';

export interface CompareStocksRequest {
  tickers: string[];
}

export interface CompareStocksTicker {
  ticker: string;
  company_name: string;
  currency: string;
  exchange: string;
}

export interface CompareStocksMetricValue {
  value: number | null;
  display_value: string;
  status: string;
  reason?: string;
}

export interface CompareStocksIndustryAverage {
  value: number | null;
  display_value: string;
  status: string;
  method?: string;
  peer_count?: number;
}

export interface CompareStocksMetric {
  key: string;
  label: string;
  unit: string;
  values: Record<string, CompareStocksMetricValue>;
  industry_average: CompareStocksIndustryAverage | null;
  formula?: string;
}

export interface CompareStocksResponse {
  as_of: string;
  source: string;
  tickers: CompareStocksTicker[];
  metrics: CompareStocksMetric[];
}

export const compareStocks = async (
  apiClient: AxiosInstance,
  request: CompareStocksRequest
): Promise<CompareStocksResponse> => {
  const response = await apiClient.post<CompareStocksResponse>(
    '/compare-stocks/compare',
    request
  );
  return response.data;
};

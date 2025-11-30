import { AxiosInstance } from 'axios';
import { createContext, useContext } from 'react';
import apiClient from '../utils/api-client';

const ApiClientContext = createContext<AxiosInstance | null>(null);

const ApiClientProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <ApiClientContext.Provider value={apiClient}>
      {children}
    </ApiClientContext.Provider>
  );
};

const useApiClient = () => {
  const apiClient = useContext(ApiClientContext);
  if (!apiClient) {
    throw new Error('ApiClient not found');
  }
  return apiClient;
};

export { ApiClientProvider, useApiClient };

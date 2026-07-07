import { StrictMode } from 'react';
import * as ReactDOM from 'react-dom/client';
import App from './app/app';
import { ThemeProvider } from './providers/ThemeProvider';
import { BrowserRouter } from 'react-router';
import './global.css';
import { ApiClientProvider } from './providers/ApiClientProvider';
import { ExchangeMarketHoursSync } from './providers/ExchangeMarketHoursSync';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './utils/api-client';
import { ToastProvider } from './providers/ToastProvider';
import { AuthProvider } from './providers/AuthProvider';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ApiClientProvider>
        <ExchangeMarketHoursSync />
        <AuthProvider>
          <ToastProvider>
            <ThemeProvider>
              <BrowserRouter>
                <App />
              </BrowserRouter>
            </ThemeProvider>
          </ToastProvider>
        </AuthProvider>
      </ApiClientProvider>
    </QueryClientProvider>
  </StrictMode>
);

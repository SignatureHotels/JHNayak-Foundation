import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Alert, Snackbar } from '@mui/material';
import { AUTH_LOGOUT_EVENT } from '../utils/auth-events';
import type { AuthLogoutDetail } from '../utils/auth-events';

type ToastSeverity = 'success' | 'info' | 'warning' | 'error';

type Toast = {
  open: boolean;
  message: string;
  severity: ToastSeverity;
};

type ToastContextValue = {
  showToast: (message: string, severity?: ToastSeverity) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toast, setToast] = useState<Toast>({
    open: false,
    message: '',
    severity: 'info',
  });

  // Prevent spamming auth-related toasts when multiple requests fail together.
  const lastSessionExpiredAtRef = useRef<number>(0);
  const lastSessionUnavailableAtRef = useRef<number>(0);

  const showToast = useCallback(
    (message: string, severity: ToastSeverity = 'info') => {
      setToast({ open: true, message, severity });
    },
    []
  );

  useEffect(() => {
    const handler = (evt: Event) => {
      const custom = evt as CustomEvent<AuthLogoutDetail>;
      const now = Date.now();

      if (custom.detail?.reason === 'session-expired') {
        if (now - lastSessionExpiredAtRef.current < 3000) return;
        lastSessionExpiredAtRef.current = now;

        showToast(
          custom.detail.message ||
            'Your session has expired. Please sign in again.',
          'warning'
        );
      }

      if (custom.detail?.reason === 'session-service-unavailable') {
        if (now - lastSessionUnavailableAtRef.current < 3000) return;
        lastSessionUnavailableAtRef.current = now;

        showToast(
          custom.detail.message ||
            'Session service unavailable. Please retry in a moment.',
          'warning'
        );
      }
    };

    window.addEventListener(AUTH_LOGOUT_EVENT, handler);
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, handler);
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setToast((t) => ({ ...t, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};

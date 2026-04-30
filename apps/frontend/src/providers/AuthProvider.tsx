import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AUTH_LOGOUT_EVENT, AUTH_SESSION_EVENT } from '../utils/auth-events';
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from '../utils/auth-storage';
import { refreshAccessToken } from '../utils/api-client';

type AuthContextValue = {
  accessToken: string | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  setAuthenticatedToken: (token: string) => void;
  clearAuthenticatedSession: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [accessToken, setAccessTokenState] = useState<string | null>(() =>
    getAccessToken()
  );
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const syncTokenFromStorage = useCallback(() => {
    setAccessTokenState(getAccessToken());
  }, []);

  useEffect(() => {
    let cancelled = false;

    const handleSessionChange = (_event: Event) => {
      syncTokenFromStorage();
    };

    const handleLogout = (_event: Event) => {
      syncTokenFromStorage();
      setIsBootstrapping(false);
    };

    window.addEventListener(AUTH_SESSION_EVENT, handleSessionChange);
    window.addEventListener(AUTH_LOGOUT_EVENT, handleLogout);

    const bootstrap = async () => {
      if (getAccessToken()) {
        setIsBootstrapping(false);
        return;
      }

      try {
        await refreshAccessToken({ suppressSessionExpiredEvent: true });
      } catch {
        clearAccessToken();
      } finally {
        if (!cancelled) {
          syncTokenFromStorage();
          setIsBootstrapping(false);
        }
      }
    };

    void bootstrap();

    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_SESSION_EVENT, handleSessionChange);
      window.removeEventListener(AUTH_LOGOUT_EVENT, handleLogout);
    };
  }, [syncTokenFromStorage]);

  const value = useMemo<AuthContextValue>(
    () => ({
      accessToken,
      isAuthenticated: Boolean(accessToken),
      isBootstrapping,
      setAuthenticatedToken: setAccessToken,
      clearAuthenticatedSession: clearAccessToken,
    }),
    [accessToken, isBootstrapping]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthState = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthState must be used within AuthProvider');
  }

  return context;
};

export const AUTH_LOGOUT_EVENT = 'auth:logout';
export const AUTH_SESSION_EVENT = 'auth:session';

export type AuthLogoutReason =
  | 'session-expired'
  | 'session-service-unavailable'
  | 'manual'
  | 'unknown';

export type AuthLogoutDetail = {
  reason: AuthLogoutReason;
  message?: string;
};

export type AuthSessionDetail = {
  isAuthenticated: boolean;
};

export const emitAuthLogout = (detail: AuthLogoutDetail) => {
  window.dispatchEvent(
    new CustomEvent<AuthLogoutDetail>(AUTH_LOGOUT_EVENT, { detail })
  );
};

export const emitAuthSessionChanged = (detail: AuthSessionDetail) => {
  window.dispatchEvent(
    new CustomEvent<AuthSessionDetail>(AUTH_SESSION_EVENT, { detail })
  );
};

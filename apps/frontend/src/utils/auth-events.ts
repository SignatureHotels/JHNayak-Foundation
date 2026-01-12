export const AUTH_LOGOUT_EVENT = 'auth:logout';

export type AuthLogoutReason = 'session-expired' | 'manual' | 'unknown';

export type AuthLogoutDetail = {
  reason: AuthLogoutReason;
  message?: string;
};

export const emitAuthLogout = (detail: AuthLogoutDetail) => {
  window.dispatchEvent(
    new CustomEvent<AuthLogoutDetail>(AUTH_LOGOUT_EVENT, { detail })
  );
};

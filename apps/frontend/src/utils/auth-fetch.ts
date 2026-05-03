import { getAccessToken } from './auth-storage';
import { refreshAccessToken } from './api-client';

type AuthFetchOptions = RequestInit & {
  retryOnUnauthorized?: boolean;
};

function withAuthorization(headers?: HeadersInit) {
  const nextHeaders = new Headers(headers);
  const token = getAccessToken();

  if (token) {
    nextHeaders.set('Authorization', `Bearer ${token}`);
  }

  return nextHeaders;
}

export async function fetchWithAuth(
  input: RequestInfo | URL,
  init: AuthFetchOptions = {}
) {
  const {
    retryOnUnauthorized = true,
    credentials = 'include',
    headers,
    ...rest
  } = init;

  const execute = () =>
    fetch(input, {
      ...rest,
      credentials,
      headers: withAuthorization(headers),
    });

  let response = await execute();

  if (retryOnUnauthorized && (response.status === 401 || response.status === 402)) {
    try {
      await refreshAccessToken();
      response = await execute();
    } catch {
      return response;
    }
  }

  return response;
}

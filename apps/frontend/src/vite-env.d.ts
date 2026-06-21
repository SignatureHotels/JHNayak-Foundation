/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_PORTFOLIO_REDIS_ONLY_TEST: string;
  /** Logo path: /assets/demo-logo.png (dev) | /assets/brand-logo.png (production) */
  readonly VITE_APP_LOGO: string;
  readonly VITE_APP_FAVICON: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

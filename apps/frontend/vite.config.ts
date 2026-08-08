/// <reference types='vitest' />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

const securityHeaders = {
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "frame-ancestors 'none';",
};

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/frontend',
  server: {
    port: 3000,
    host: 'localhost',
    headers: securityHeaders,
    proxy: {
      '/api/v1': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/v1/, ''),
      },
    },
  },
  preview: {
    port: 3000,
    host: 'localhost',
    headers: securityHeaders,
  },
  resolve: {
    alias: {
      '@jhnayak-workspace/frontend': path.resolve(__dirname, './src'),
      // @highcharts/react v5 has no "exports" field, so Vite can't resolve
      // subpath imports. We alias them directly to the physical files.
      'highcharts/highstock': path.resolve(
        __dirname,
        '../../node_modules/highcharts/highstock.js'
      ),
      '@highcharts/react/Stock': path.resolve(
        __dirname,
        '../../node_modules/@highcharts/react/Stock.js'
      ),
    },
  },
  plugins: [react()],
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [],
  // },
  build: {
    outDir: './dist',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
  test: {
    name: '@jhnayak-workspace/frontend',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const,
    },
  },
}));

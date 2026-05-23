import path from 'path';
import { defineConfig } from 'vitest/config';

/** Backend unit tests (Node); separate config from the frontend Vitest project. */
export default defineConfig({
  root: path.resolve(__dirname),
  test: {
    environment: 'node',
    include: ['src/**/*.spec.ts'],
    passWithNoTests: true,
  },
});

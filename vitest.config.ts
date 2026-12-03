import { configDefaults, defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    exclude: [...configDefaults.exclude, 'tests/e2e/**'],
    environmentOptions: {
      jsdom: {
        url: 'http://localhost/en',
      },
    },
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
});

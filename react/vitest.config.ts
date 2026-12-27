import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    
    testTimeout: 15000,
    
    environmentOptions: {
      happyDOM: {
        settings: {
          disableCSSFileLoading: true,
          disableJavaScriptFileLoading: true,
        },
      },
    },
    
    maxWorkers: 4,
    
    exclude: ['**/node_modules/**', '**/dist/**', 'e2e/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text-summary'],
      include: ['src/**/*.{ts,tsx}', 'server/**/*.mjs'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/**/__tests__/**', 'src/**/*.d.ts'],
      
      thresholds: {
        statements: 49,
        branches: 41,
        functions: 52,
        lines: 50,
      },
    },
  },
});

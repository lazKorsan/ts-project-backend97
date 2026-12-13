import { defineConfig } from '@playwright/test';
import { Config } from './Config';

export default defineConfig({
  timeout: 60000,
  testDir: './src/NativeTest',
  testIgnore: [
    '**/node_modules/**',
    '**/target/**',
  ],
  testMatch: '**/*.spec.ts',

  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  // Test artifact'ları (trace vb.) buraya yazılır
  outputDir: 'target/test-results',

  reporter: [
    // Playwright HTML raporu -> target/playwright-report
    ['html', { outputFolder: 'target/playwright-report', open: 'never' }],

    // Allure sonuçları -> target/allure-results (Cucumber ile aynı çatı)
    [
      'allure-playwright',
      {
        resultsDir: 'target/allure-results',
        detail: true,
        outputFolder: 'target/allure-results',
      },
    ],
  ],

  use: {
    // Config.ts ile tam entegrasyon: Tüm Native testlerde request doğrudan bu ayarlarla başlar
    baseURL: Config.baseURL,
    extraHTTPHeaders: Config.getDefaultHeaders(),
    trace: 'retain-on-failure',
  },

  projects: [
    {
      name: 'API-Tests',
    },
  ],
});
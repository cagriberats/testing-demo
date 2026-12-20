import { defineConfig } from '@playwright/test';

const goster = !!process.env.HEADED; // panelde "tarayıcıyı göster" seçiliyse

export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  expect: { timeout: 3000 },
  use: {
    baseURL: 'http://127.0.0.1:3100',
    channel: 'msedge', // bilgisayardaki Edge kullanılır, ayrıca tarayıcı indirmek gerekmez
    headless: !goster,
    viewport: { width: 1000, height: 720 },
    launchOptions: { slowMo: goster ? 900 : 0 },
  },
  // Testler, açık olan siteyi bozmasın diye kendi sunucusunu başlatır.
  webServer: {
    command: 'node src/server.js',
    env: { PORT: '3100' },
    url: 'http://127.0.0.1:3100/api/urunler',
  },
});

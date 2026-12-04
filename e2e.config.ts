import { defineConfig } from 'e2e';
import { web } from '@e2e-dev/web';

// 対象サイトのオリジン。環境変数 APP_URL で差し替えられる。
const APP_URL = process.env.APP_URL ?? 'https://hotel-example-site.takeyaqa.dev';

// 1980 x 1080 の画面で、日本語ロケールのブラウザを使う。
const WINDOW_SIZE = { width: 1980, height: 1080 };
const LOCALE = 'ja-JP';

export default defineConfig({
  tests: ['tests/**/*.e2e.ts'],
  targets: [
    {
      name: 'chromium',
      engine: web({
        viewport: WINDOW_SIZE,
        locale: LOCALE,
      }),
      app: {
        url: APP_URL,
      },
    },
  ],
  // 成功時も証跡を残す（参考リポジトリの keepVideoForPassedTests / keepTraceForPassedTests に相当）。
  trace: 'on',
  video: 'on',
});

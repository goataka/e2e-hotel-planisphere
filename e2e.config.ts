import { defineConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { claudeCode } from '@e2e-dev/acp';

// 対象サイトのオリジン。環境変数 APP_URL で差し替えられる。
const APP_URL = process.env.APP_URL ?? 'https://hotel-example-site.takeyaqa.dev';

// 1980 x 1080 の画面で、日本語ロケールのブラウザを使う。
const WINDOW_SIZE = { width: 1980, height: 1080 };
const LOCALE = 'ja-JP';

// エージェントは Claude Code のログインで動かす（API キー不要）。
// 事前に `claude` でサインインしておく。
const AGENT_SYSTEM = 'You are a thorough QA agent. Verify every outcome.';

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
  agents: {
    default: {
      executor: claudeCode({ system: AGENT_SYSTEM }),
      context: 'HOTEL PLANISPHERE is a Japanese hotel booking practice site. Labels and messages are in Japanese.',
    },
  },
  // テスト用の会員。パスワードは環境変数で差し替えられる（未設定時は公開のデモ値）。
  credentials: {
    premiumMember: {
      username: 'ichiro@example.com',
      password: process.env.PREMIUM_MEMBER_PASSWORD ?? 'password',
    },
    normalMember: {
      username: 'sakura@example.com',
      password: process.env.NORMAL_MEMBER_PASSWORD ?? 'pass1234',
    },
  },
  // 成功時も証跡を残す（参考リポジトリの keepVideoForPassedTests / keepTraceForPassedTests に相当）。
  trace: 'on',
  video: 'on',
});

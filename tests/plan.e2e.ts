// features/plan.feature に対応する。
import { test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { SITE_PATH } from './support/site.ts';

const OPEN_PLAN_PAGE_GOAL = 'ナビゲーションの「宿泊予約」を開く';

const PLAN_NAMES_WITHOUT_LOGIN = [
  'お得な特典付きプラン',
  '素泊まり',
  '出張ビジネスプラン',
  'エステ・マッサージプラン',
  '貸し切り露天風呂プラン',
  'カップル限定プラン',
  'テーマパーク優待プラン',
] as const;

const PLAN_NAMES_FOR_NORMAL_MEMBER = [
  'お得な特典付きプラン',
  'ディナー付きプラン',
  'お得なプラン',
  '素泊まり',
  '出張ビジネスプラン',
  'エステ・マッサージプラン',
  '貸し切り露天風呂プラン',
  'カップル限定プラン',
  'テーマパーク優待プラン',
] as const;

const PLAN_NAMES_FOR_PREMIUM_MEMBER = [
  'お得な特典付きプラン',
  'プレミアムプラン',
  'ディナー付きプラン',
  'お得なプラン',
  '素泊まり',
  '出張ビジネスプラン',
  'エステ・マッサージプラン',
  '貸し切り露天風呂プラン',
  'カップル限定プラン',
  'テーマパーク優待プラン',
] as const;

// プラン情報は Ajax で非同期に読み込まれるため、件数の一致を待ってから各プラン名を確認する。
const PLAN_CARD_TITLE_SELECTOR = '.card-title';

test.describe('宿泊プラン一覧', () => {
  test.beforeEach(async ({ app }) => {
    await app.open(SITE_PATH.home);
  });

  test('未ログイン状態でプラン一覧が表示されること', async ({ agent, browser, screen }) => {
    await agent.act(OPEN_PLAN_PAGE_GOAL);

    await expect(browser.locator(PLAN_CARD_TITLE_SELECTOR)).toHaveCount(PLAN_NAMES_WITHOUT_LOGIN.length);
    for (const planName of PLAN_NAMES_WITHOUT_LOGIN) {
      await expect(screen.getByText(planName, { exact: true })).toBeVisible();
    }
  });

  test(
    '一般会員でログイン状態でプラン一覧が表示されること',
    { session: 'normalMember' },
    async ({ agent, browser, screen }) => {
      await agent.act(OPEN_PLAN_PAGE_GOAL);

      await expect(browser.locator(PLAN_CARD_TITLE_SELECTOR)).toHaveCount(PLAN_NAMES_FOR_NORMAL_MEMBER.length);
      for (const planName of PLAN_NAMES_FOR_NORMAL_MEMBER) {
        await expect(screen.getByText(planName, { exact: true })).toBeVisible();
      }
    },
  );

  test(
    'プレミアム会員でログイン状態でプラン一覧が表示されること',
    { session: 'premiumMember' },
    async ({ agent, browser, screen }) => {
      await agent.act(OPEN_PLAN_PAGE_GOAL);

      await expect(browser.locator(PLAN_CARD_TITLE_SELECTOR)).toHaveCount(PLAN_NAMES_FOR_PREMIUM_MEMBER.length);
      for (const planName of PLAN_NAMES_FOR_PREMIUM_MEMBER) {
        await expect(screen.getByText(planName, { exact: true })).toBeVisible();
      }
    },
  );
});

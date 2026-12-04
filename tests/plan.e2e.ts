// features/plan.feature に対応する。
import { test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { expectCurrentPage, logIn, moveToNavigationItem, openHomePage } from './support/steps.ts';
import { REGISTERED_USER, SITE_PATH } from './support/site.ts';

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

// プラン情報は Ajax で非同期に読み込まれるため、件数と各プラン名を待ってから確認する。
const PLAN_CARD_TITLE_SELECTOR = '.card-title';

test.describe('宿泊プラン一覧', () => {
  test('未ログイン状態でプラン一覧が表示されること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await moveToNavigationItem(context, '宿泊予約');

    await expectCurrentPage(context, SITE_PATH.plans);
    await expect(browser.locator(PLAN_CARD_TITLE_SELECTOR)).toHaveCount(PLAN_NAMES_WITHOUT_LOGIN.length);
    for (const planName of PLAN_NAMES_WITHOUT_LOGIN) {
      await expect(screen.getByText(planName, { exact: true })).toBeVisible();
    }
  });

  test('一般会員でログイン状態でプラン一覧が表示されること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await moveToNavigationItem(context, 'ログイン');
    await logIn(context, REGISTERED_USER.normalMember.email, REGISTERED_USER.normalMember.password);
    await moveToNavigationItem(context, '宿泊予約');

    await expect(browser.locator(PLAN_CARD_TITLE_SELECTOR)).toHaveCount(PLAN_NAMES_FOR_NORMAL_MEMBER.length);
    for (const planName of PLAN_NAMES_FOR_NORMAL_MEMBER) {
      await expect(screen.getByText(planName, { exact: true })).toBeVisible();
    }
  });

  test('プレミアム会員でログイン状態でプラン一覧が表示されること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await moveToNavigationItem(context, 'ログイン');
    await logIn(context, REGISTERED_USER.premiumMember.email, REGISTERED_USER.premiumMember.password);
    await moveToNavigationItem(context, '宿泊予約');

    await expect(browser.locator(PLAN_CARD_TITLE_SELECTOR)).toHaveCount(PLAN_NAMES_FOR_PREMIUM_MEMBER.length);
    for (const planName of PLAN_NAMES_FOR_PREMIUM_MEMBER) {
      await expect(screen.getByText(planName, { exact: true })).toBeVisible();
    }
  });
});

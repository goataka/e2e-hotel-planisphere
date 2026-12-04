// features/login.feature に対応する。
import { test } from '@e2e-dev/web';
import {
  expectCurrentPage,
  expectElementToContainText,
  logIn,
  moveToNavigationItem,
  openHomePage,
} from './support/steps.ts';
import { REGISTERED_USER, SITE_PATH } from './support/site.ts';

const REQUIRED_FIELD_MESSAGE = 'このフィールドを入力してください。';
const UNREGISTERED_USER_MESSAGE = 'メールアドレスまたはパスワードが違います。';
const UNREGISTERED_USER = { email: 'error@example.com', password: 'error' } as const;

test.describe('ログイン', () => {
  test('定義済みユーザでログインができること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await moveToNavigationItem(context, 'ログイン');

    await logIn(context, REGISTERED_USER.premiumMember.email, REGISTERED_USER.premiumMember.password);

    await expectCurrentPage(context, SITE_PATH.mypage);
  });

  test('未入力でエラーとなること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await moveToNavigationItem(context, 'ログイン');

    await logIn(context, '', '');

    await expectElementToContainText(context, '#email-message', REQUIRED_FIELD_MESSAGE);
    await expectElementToContainText(context, '#password-message', REQUIRED_FIELD_MESSAGE);
  });

  test('未登録のユーザでエラーとなること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await moveToNavigationItem(context, 'ログイン');

    await logIn(context, UNREGISTERED_USER.email, UNREGISTERED_USER.password);

    await expectElementToContainText(context, '#email-message', UNREGISTERED_USER_MESSAGE);
    await expectElementToContainText(context, '#password-message', UNREGISTERED_USER_MESSAGE);
  });
});

// features/login.feature に対応する。
import { test } from '@e2e-dev/web';
import { credentials } from 'e2e';
import { expectElementText, expectPageUrl } from './support/checks.ts';
import { SITE_PATH } from './support/site.ts';
import { SIGN_IN_GOAL } from './support/goals.ts';

const UNREGISTERED_USER = { email: 'error@example.com', password: 'error' } as const;
const REQUIRED_FIELD_MESSAGE = 'このフィールドを入力してください。';
const UNREGISTERED_USER_MESSAGE = 'メールアドレスまたはパスワードが違います。';

test.describe('ログイン', () => {
  test.beforeEach(async ({ app }) => {
    await app.open(SITE_PATH.home);
  });

  test('定義済みユーザでログインができること', async ({ agent, browser, screen }) => {
    const member = credentials.user('premiumMember');

    await agent.act(SIGN_IN_GOAL, { params: { email: member.username, password: member.password } });

    await expectPageUrl({ browser, screen }, SITE_PATH.mypage);
  });

  test('未入力でエラーとなること', async ({ agent, browser, screen }) => {
    await agent.act('ナビゲーションの「ログイン」を開き、メールアドレスとパスワードを空のまま送信する');

    await expectElementText({ browser, screen }, '#email-message', REQUIRED_FIELD_MESSAGE);
    await expectElementText({ browser, screen }, '#password-message', REQUIRED_FIELD_MESSAGE);
  });

  test('未登録のユーザでエラーとなること', async ({ agent, browser, screen }) => {
    await agent.act(SIGN_IN_GOAL, {
      params: { email: UNREGISTERED_USER.email, password: UNREGISTERED_USER.password },
    });

    await expectElementText({ browser, screen }, '#email-message', UNREGISTERED_USER_MESSAGE);
    await expectElementText({ browser, screen }, '#password-message', UNREGISTERED_USER_MESSAGE);
  });
});

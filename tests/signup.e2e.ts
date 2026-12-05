// features/signup.feature に対応する。
import { test } from '@e2e-dev/web';
import { expectFieldError, expectNoFieldError, expectPageUrl, expectRequiredFieldError } from './support/checks.ts';
import { SITE_PATH } from './support/site.ts';
import { SIGNUP_GOAL } from './support/goals.ts';

const NEW_USER = {
  email: 'new-user@example.com',
  // 「password」はプレミアム会員のパスワードと同じ文字列で伏せ字になるため使わない。
  password: 'newuser123',
  username: '新規ユーザ１',
} as const;

const NEW_USER_SIGNUP_PARAMS = {
  email: NEW_USER.email,
  pass: NEW_USER.password,
  passConfirmation: NEW_USER.password,
  username: NEW_USER.username,
  address: '神奈川県横浜市港区',
  tel: '01234567891',
  birthday: '2000-01-01',
  rank: '一般会員',
  gender: '女性',
  notification: '受け取る',
} as const;

test.describe('会員登録', () => {
  test.beforeEach(async ({ app }) => {
    await app.open(SITE_PATH.home);
  });

  test('ユーザの新規登録ができること', async ({ agent, browser, screen }) => {
    await agent.act(SIGNUP_GOAL, { params: NEW_USER_SIGNUP_PARAMS });

    await expectPageUrl({ browser, screen }, SITE_PATH.mypage);
  });

  test('必須項目を未入力にするとエラーとなること', async ({ agent, browser, screen }) => {
    await agent.act(
      '会員登録ページを開き、メールアドレス・パスワード・パスワード（確認）・氏名・住所・電話番号・生年月日は何も入力せず空のままにし、会員ランクを {rank}、性別を {gender}、お知らせを {notification} に指定して「登録」ボタンを押す',
      { params: { rank: 'プレミアム会員', gender: '回答しない', notification: '受け取らない' } },
    );

    await expectRequiredFieldError({ browser, screen }, '#email');
    await expectRequiredFieldError({ browser, screen }, '#password');
    await expectRequiredFieldError({ browser, screen }, '#password-confirmation');
    await expectRequiredFieldError({ browser, screen }, '#username');
    await expectNoFieldError({ browser, screen }, '#address');
    await expectNoFieldError({ browser, screen }, '#tel');
    await expectNoFieldError({ browser, screen }, '#gender');
    await expectNoFieldError({ browser, screen }, '#birthday');
  });

  test('指定のフォーマット外の入力でエラーとなること', async ({ agent, browser, screen }) => {
    await agent.act(SIGNUP_GOAL, {
      params: {
        email: 'a',
        pass: '1234567',
        passConfirmation: '1',
        username: 'テストテスト',
        address: '千葉県千葉市',
        tel: '1234567890',
        birthday: '2000-01-01',
        rank: '一般会員',
        gender: 'その他',
        notification: '受け取る',
      },
    });

    await expectFieldError({ browser, screen }, '#email', 'メールアドレスを入力してください。');
    await expectFieldError({ browser, screen }, '#password', '8文字以上で入力してください。');
    await expectFieldError({ browser, screen }, '#password-confirmation', '8文字以上で入力してください。');
    await expectNoFieldError({ browser, screen }, '#username');
    await expectNoFieldError({ browser, screen }, '#address');
    await expectFieldError({ browser, screen }, '#tel', '指定されている形式で入力してください。');
    await expectNoFieldError({ browser, screen }, '#gender');
    await expectNoFieldError({ browser, screen }, '#birthday');
  });

  test('登録済みのメールアドレスはエラーとなること', async ({ agent, browser, screen }) => {
    await agent.act(SIGNUP_GOAL, { params: NEW_USER_SIGNUP_PARAMS });
    await agent.act('ナビゲーションの「ログアウト」を押してログアウトする');

    await agent.act(SIGNUP_GOAL, { params: NEW_USER_SIGNUP_PARAMS });

    await expectFieldError({ browser, screen }, '#email', 'このメールアドレスはすでに登録済みです。');
  });

  test('入力パスワードが一致しないとエラーとなること', async ({ agent, browser, screen }) => {
    await agent.act(SIGNUP_GOAL, {
      params: {
        ...NEW_USER_SIGNUP_PARAMS,
        passConfirmation: '123456789',
        gender: '男性',
      },
    });

    await expectFieldError({ browser, screen }, '#password-confirmation', '入力されたパスワードと一致しません。');
  });
});

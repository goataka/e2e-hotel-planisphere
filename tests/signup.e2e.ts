// features/signup.feature に対応する。
import { test } from '@e2e-dev/web';
import {
  expectCurrentPage,
  expectFieldErrorMessage,
  expectNoFieldErrorMessage,
  expectRequiredFieldErrorMessage,
  fillSignupForm,
  logOut,
  moveToNavigationItem,
  openHomePage,
  submitSignupForm,
  type SiteContext,
} from './support/steps.ts';
import { SITE_PATH } from './support/site.ts';

const NEW_USER_EMAIL = 'new-user@example.com';
const NEW_USER_PASSWORD = 'password';
const NEW_USER_NAME = '新規ユーザ１';

// 新規ユーザを登録してからログアウトし、登録済みの状態にする。
const registerNewUserAndLogOut = async (context: SiteContext): Promise<void> => {
  await moveToNavigationItem(context, '会員登録');
  await fillSignupForm(context, {
    email: NEW_USER_EMAIL,
    password: NEW_USER_PASSWORD,
    passwordConfirmation: NEW_USER_PASSWORD,
    username: NEW_USER_NAME,
  });
  await submitSignupForm(context);
  await logOut(context);
};

test.describe('会員登録', () => {
  test('ユーザの新規登録ができること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await moveToNavigationItem(context, '会員登録');

    await fillSignupForm(context, {
      email: NEW_USER_EMAIL,
      password: NEW_USER_PASSWORD,
      passwordConfirmation: NEW_USER_PASSWORD,
      username: NEW_USER_NAME,
      rank: '一般会員',
      address: '神奈川県横浜市港区',
      tel: '01234567891',
      gender: '女性',
      birthday: '01-01-2000',
      notification: '受け取る',
    });
    await submitSignupForm(context);

    await expectCurrentPage(context, SITE_PATH.mypage);
  });

  test('必須項目を未入力にするとエラーとなること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await moveToNavigationItem(context, '会員登録');

    await fillSignupForm(context, {
      email: '',
      password: '',
      passwordConfirmation: '',
      username: '',
      rank: 'プレミアム会員',
      address: '',
      tel: '',
      gender: '回答しない',
      birthday: '',
      notification: '受け取らない',
    });
    await submitSignupForm(context);

    await expectRequiredFieldErrorMessage(context, '#email');
    await expectRequiredFieldErrorMessage(context, '#password');
    await expectRequiredFieldErrorMessage(context, '#password-confirmation');
    await expectRequiredFieldErrorMessage(context, '#username');
    await expectNoFieldErrorMessage(context, '#address');
    await expectNoFieldErrorMessage(context, '#tel');
    await expectNoFieldErrorMessage(context, '#gender');
    await expectNoFieldErrorMessage(context, '#birthday');
  });

  test('指定のフォーマット外の入力でエラーとなること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await moveToNavigationItem(context, '会員登録');

    await fillSignupForm(context, {
      email: 'a',
      password: '1234567',
      passwordConfirmation: '1',
      username: 'テストテスト',
      rank: '一般会員',
      address: '千葉県千葉市',
      tel: '1234567890',
      gender: 'その他',
      birthday: '01-01-2000',
      notification: '受け取る',
    });
    await submitSignupForm(context);

    await expectFieldErrorMessage(context, '#email', 'メールアドレスを入力してください。');
    await expectFieldErrorMessage(context, '#password', '8文字以上で入力してください。');
    await expectFieldErrorMessage(context, '#password-confirmation', '8文字以上で入力してください。');
    await expectNoFieldErrorMessage(context, '#username');
    await expectNoFieldErrorMessage(context, '#address');
    await expectFieldErrorMessage(context, '#tel', '指定されている形式で入力してください。');
    await expectNoFieldErrorMessage(context, '#gender');
    await expectNoFieldErrorMessage(context, '#birthday');
  });

  test('登録済みのメールアドレスはエラーとなること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await registerNewUserAndLogOut(context);

    await moveToNavigationItem(context, '会員登録');
    await fillSignupForm(context, {
      email: NEW_USER_EMAIL,
      password: NEW_USER_PASSWORD,
      passwordConfirmation: NEW_USER_PASSWORD,
      username: NEW_USER_NAME,
      rank: '一般会員',
      address: '神奈川県横浜市港区',
      tel: '01234567891',
      gender: '女性',
      birthday: '01-01-2000',
      notification: '受け取る',
    });
    await submitSignupForm(context);

    await expectFieldErrorMessage(context, '#email', 'このメールアドレスはすでに登録済みです。');
  });

  test('入力パスワードが一致しないとエラーとなること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await moveToNavigationItem(context, '会員登録');

    await fillSignupForm(context, {
      email: NEW_USER_EMAIL,
      password: NEW_USER_PASSWORD,
      passwordConfirmation: '123456789',
      rank: '一般会員',
      address: '神奈川県横浜市港区',
      tel: '01234567891',
      gender: '男性',
      birthday: '01-01-2000',
      notification: '受け取る',
    });
    await submitSignupForm(context);

    await expectFieldErrorMessage(context, '#password-confirmation', '入力されたパスワードと一致しません。');
  });
});

// 画面の値を決定的に確認するヘルパー。
// 文言・件数・入力値など、正確な値はエージェントに判定させず expect で確認する。

import { expect } from 'e2e';
import type { Browser, Screen } from './types.ts';
import { SITE_ORIGIN } from './site.ts';

const REQUIRED_FIELD_MESSAGE = 'このフィールドを入力してください。';

type Context = { readonly browser: Browser; readonly screen: Screen };

const escapeRegularExpression = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// URL が指定パスと一致する（末尾の「?」は許容する）。
export const expectPageUrl = (context: Context, path: string): Promise<void> =>
  expect(context.browser).toHaveURL(new RegExp(`^${escapeRegularExpression(`${SITE_ORIGIN}${path}`)}\\??$`));

// 画面全体に文字列がある／ない。
export const expectPageText = (context: Context, text: string): Promise<void> =>
  expect(context.browser.locator('body')).toContainText(text);

export const expectNoPageText = (context: Context, text: string): Promise<void> =>
  expect(context.browser.locator('body')).not.toContainText(text);

// 要素（CSS セレクター）の中に文字列がある。
export const expectElementText = (context: Context, selector: string, text: string): Promise<void> =>
  expect(context.browser.locator(selector)).toContainText(text);

// 入力欄（CSS セレクター）の値。ラベルには「必須」バッジが付くため、ID で特定する。
export const expectFieldValue = (context: Context, selector: string, value: string): Promise<void> =>
  expect(context.browser.locator(selector)).toHaveValue(value);

// 入力欄の直後にあるエラーメッセージ。
export const expectFieldError = (context: Context, fieldSelector: string, message: string): Promise<void> =>
  expect(context.browser.locator(`${fieldSelector} ~ .invalid-feedback`)).toContainText(message);

export const expectNoFieldError = (context: Context, fieldSelector: string): Promise<void> =>
  expect(context.browser.locator(`${fieldSelector} ~ .invalid-feedback`)).toBeHidden();

export const expectRequiredFieldError = (context: Context, fieldSelector: string): Promise<void> =>
  expectFieldError(context, fieldSelector, REQUIRED_FIELD_MESSAGE);

export type MyPageProfile = {
  readonly email: string;
  readonly username: string;
  readonly rank: string;
  readonly address: string;
  readonly tel: string;
  readonly gender: string;
  readonly birthday: string;
  readonly notification: string;
};

export const expectMyPageProfile = async (context: Context, profile: MyPageProfile): Promise<void> => {
  await expectElementText(context, '#email', profile.email);
  await expectElementText(context, '#username', profile.username);
  await expectElementText(context, '#rank', profile.rank);
  await expectElementText(context, '#address', profile.address);
  await expectElementText(context, '#tel', profile.tel);
  await expectElementText(context, '#gender', profile.gender);
  await expectElementText(context, '#birthday', profile.birthday);
  await expectElementText(context, '#notification', profile.notification);
};

export const expectTotalBill = (context: Context, amountText: string): Promise<void> =>
  expectElementText(context, '#total-bill', `合計 ${amountText}円（税込み）`);

export const expectRoomInformation = (context: Context, roomName: string): Promise<void> =>
  expect(
    context.browser.frameLocator('.embed-responsive-item').locator('h5').filter({ hasText: roomName }),
  ).toBeVisible();

export const expectSuccessDialogMessage = (context: Context, message: string): Promise<void> =>
  expect(context.browser.locator('#success-modal .modal-body').filter({ hasText: message })).toBeVisible();

export const expectOnlyOneTabOpen = (context: Context): Promise<void> =>
  expect.poll(() => context.browser.tabs().length).toBe(1);

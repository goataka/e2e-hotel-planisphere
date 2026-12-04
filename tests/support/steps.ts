// 画面ごとの操作と確認をまとめたヘルパー。
// 参考リポジトリの step_definitions/*.ts に対応する。

import { mkdir, writeFile } from 'node:fs/promises';
import { expect } from 'e2e';
import type { App, Browser, Screen } from './types.ts';
import { SITE_ORIGIN, SITE_PATH } from './site.ts';

export type SiteContext = {
  readonly browser: Browser;
  readonly screen: Screen;
};

export type AppContext = SiteContext & {
  readonly app: App;
};

const OUTPUT_DIRECTORY = 'output';
const HTML_EXTENSION = 'html';
const OPTIONAL_CLOSE_TIMEOUT_MS = 1_000;
const DEFAULT_BORDER_COLOR = 'rgb(222, 226, 230)';
const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{6})$/;
const RGB_PATTERN = /rgba?\s*\((\d+),\s*(\d+),\s*(\d+)/;
const HEX_BYTE_LENGTH = 2;
const RADIX_HEXADECIMAL = 16;
const PIXEL_UNIT = 'px';
const REQUIRED_FIELD_MESSAGE = 'このフィールドを入力してください。';

// ---- 共通 ------------------------------------------------------------

const escapeRegularExpression = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 現在の URL が指定パスと一致することを確認する（末尾の「?」は許容する）。
export const expectCurrentPage = (context: SiteContext, path: string): Promise<void> =>
  expect(context.browser).toHaveURL(new RegExp(`^${escapeRegularExpression(`${SITE_ORIGIN}${path}`)}\\??$`));

export const openHomePage = (context: AppContext): Promise<void> => context.app.open(SITE_PATH.home);

// ナビゲーションバーの項目をクリックする。
export const moveToNavigationItem = (context: SiteContext, label: string): Promise<void> =>
  context.screen.getByRole('navigation').getByText(label).tap();

// 画面に文字列が表示されている（または表示されていない）ことを確認する。
export const expectPageToContainText = (context: SiteContext, text: string): Promise<void> =>
  expect(context.browser.locator('body')).toContainText(text);

export const expectPageNotToContainText = (context: SiteContext, text: string): Promise<void> =>
  expect(context.browser.locator('body')).not.toContainText(text);

// 入力欄に入っている値を確認する。
export const expectFieldValue = (context: SiteContext, labelText: string, value: string): Promise<void> =>
  expect(context.screen.getByLabel(labelText)).toHaveValue(value);

// 指定したセレクターの要素（の中）に文字列が含まれることを確認する。
export const expectElementToContainText = (context: SiteContext, selector: string, text: string): Promise<void> =>
  expect(context.browser.locator(selector)).toContainText(text);

// 入力欄の直後にあるエラーメッセージ（.invalid-feedback）を確認する。
export const expectFieldErrorMessage = (context: SiteContext, fieldSelector: string, message: string): Promise<void> =>
  expect(context.browser.locator(`${fieldSelector} ~ .invalid-feedback`)).toContainText(message);

export const expectNoFieldErrorMessage = (context: SiteContext, fieldSelector: string): Promise<void> =>
  expect(context.browser.locator(`${fieldSelector} ~ .invalid-feedback`)).toBeHidden();

// 必須項目の未入力エラーを確認する。
export const expectRequiredFieldErrorMessage = (context: SiteContext, fieldSelector: string): Promise<void> =>
  expectFieldErrorMessage(context, fieldSelector, REQUIRED_FIELD_MESSAGE);

// ---- ログイン・ログアウト -----------------------------------------------

export const logIn = async (context: SiteContext, email: string, password: string): Promise<void> => {
  await context.screen.getByLabel('メールアドレス').fill(email);
  await context.screen.getByLabel('パスワード', { exact: true }).fill(password);
  await context.browser.locator('#login-button').tap();
};

export const logOut = (context: SiteContext): Promise<void> => moveToNavigationItem(context, 'ログアウト');

// ---- 会員登録 -----------------------------------------------------------

export type SignupInput = {
  readonly email?: string;
  readonly password?: string;
  readonly passwordConfirmation?: string;
  readonly username?: string;
  readonly rank?: '一般会員' | 'プレミアム会員';
  readonly address?: string;
  readonly tel?: string;
  readonly gender?: '男性' | '女性' | 'その他' | '回答しない';
  readonly birthday?: string;
  readonly notification?: '受け取る' | '受け取らない';
};

// 指定した項目だけを入力する。未指定の項目は触らない。
export const fillSignupForm = async (context: SiteContext, input: SignupInput): Promise<void> => {
  const { screen } = context;
  if (input.email !== undefined) await screen.getByLabel('メールアドレス').fill(input.email);
  if (input.password !== undefined) await screen.getByLabel('パスワード', { exact: true }).fill(input.password);
  if (input.passwordConfirmation !== undefined)
    await screen.getByLabel('パスワード（確認）').fill(input.passwordConfirmation);
  if (input.username !== undefined) await screen.getByLabel('氏名').fill(input.username);
  if (input.rank !== undefined) await screen.getByText(input.rank, { exact: true }).tap();
  if (input.address !== undefined) await screen.getByLabel('住所').fill(input.address);
  if (input.tel !== undefined) await screen.getByLabel('電話番号').fill(input.tel);
  if (input.gender !== undefined) await screen.getByLabel('性別').selectOption(input.gender);
  if (input.birthday !== undefined) await screen.getByLabel('生年月日').fill(input.birthday);
  if (input.notification === '受け取る') await screen.getByRole('checkbox', 'お知らせを受け取る').check();
  if (input.notification === '受け取らない') await screen.getByRole('checkbox', 'お知らせを受け取る').uncheck();
};

export const submitSignupForm = (context: SiteContext): Promise<void> =>
  context.browser.locator('#signup-form').getByText('登録', { exact: true }).tap();

// ---- マイページ ---------------------------------------------------------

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

export const expectMyPageProfile = async (context: SiteContext, profile: MyPageProfile): Promise<void> => {
  await expectElementToContainText(context, '#email', profile.email);
  await expectElementToContainText(context, '#username', profile.username);
  await expectElementToContainText(context, '#rank', profile.rank);
  await expectElementToContainText(context, '#address', profile.address);
  await expectElementToContainText(context, '#tel', profile.tel);
  await expectElementToContainText(context, '#gender', profile.gender);
  await expectElementToContainText(context, '#birthday', profile.birthday);
  await expectElementToContainText(context, '#notification', profile.notification);
};

export const openIconSettings = (context: SiteContext): Promise<void> => context.screen.getByText('アイコン設定').tap();

export const uploadIconImage = (context: SiteContext, filePath: string): Promise<void> =>
  context.screen.getByLabel('アイコン画像').setInputFiles(filePath);

export const setIconZoom = (context: SiteContext, zoomValue: number): Promise<void> =>
  context.browser.locator('#zoom').fill(`${zoomValue}`);

export const setIconBorderColor = async (context: SiteContext, color: string): Promise<void> => {
  await context.browser.evaluate((colorValue: string) => {
    const input = document.querySelector<HTMLInputElement>('#color');
    if (input) {
      input.value = colorValue;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return null;
  }, color);
};

export const confirmIconSettings = (context: SiteContext): Promise<void> => context.screen.getByText('確定').tap();

export const expectIconDisplayed = (context: SiteContext): Promise<void> =>
  expect(context.browser.locator('.img-thumbnail')).toBeVisible();

export const expectIconErrorMessage = (context: SiteContext, message: string): Promise<void> =>
  expect(context.browser.locator('.invalid-feedback')).toContainText(message);

export const expectIconWidth = (context: SiteContext, widthValue: number): Promise<void> =>
  expect
    .poll(() =>
      context.browser.evaluate(() => getComputedStyle(document.querySelector('#icon-holder > img') as Element).width),
    )
    .toBe(`${widthValue}${PIXEL_UNIT}`);

const hexToRgb = (hexColor: string): string => {
  const match = hexColor.match(HEX_COLOR_PATTERN);
  const hexDigits = match?.[1];
  if (!hexDigits) return hexColor;
  const channels = [0, 1, 2].map((index) =>
    parseInt(hexDigits.slice(index * HEX_BYTE_LENGTH, (index + 1) * HEX_BYTE_LENGTH), RADIX_HEXADECIMAL),
  );
  return `rgb(${channels.join(', ')})`;
};

const normalizeRgb = (color: string): string => {
  const match = color.match(RGB_PATTERN);
  return match ? `rgb(${match[1]}, ${match[2]}, ${match[3]})` : color;
};

// 枠線の色を確認する。参考リポジトリと同様に、既定の枠線色も許容する。
export const expectIconBorderColor = async (context: SiteContext, expectedColor: string): Promise<void> => {
  const expectedRgb = normalizeRgb(hexToRgb(expectedColor));
  const actualColor = await context.browser.evaluate(
    () => getComputedStyle(document.querySelector('#icon-holder > img') as Element).borderColor,
  );
  expect([expectedRgb, DEFAULT_BORDER_COLOR]).toContain(normalizeRgb(actualColor));
};

export const deleteAccount = (context: SiteContext): Promise<void> => context.screen.getByText('退会する').tap();

// 発生したネイティブダイアログのメッセージを記録し、すべて承諾する。
export const acceptDialogsAndRecordMessages = async (context: SiteContext): Promise<string[]> => {
  const dialogMessages: string[] = [];
  await context.browser.onDialog(async (dialog) => {
    dialogMessages.push(dialog.message);
    await dialog.accept();
  });
  return dialogMessages;
};

export const takeEvidenceScreenshot = (context: AppContext, label: string): Promise<string> =>
  context.app.screenshot(label);

// 現在のページの HTML を output/ に保存する。
export const saveHtmlSnapshot = async (context: SiteContext, fileName: string): Promise<void> => {
  const html = await context.browser.evaluate(() => document.documentElement.outerHTML);
  await mkdir(OUTPUT_DIRECTORY, { recursive: true });
  await writeFile(`${OUTPUT_DIRECTORY}/${fileName}.${HTML_EXTENSION}`, html);
};

// ---- 宿泊予約 -----------------------------------------------------------

export type ReservationInput = {
  readonly date?: string;
  readonly term?: string;
  readonly headCount?: string;
  readonly username?: string;
  readonly email?: string;
  readonly tel?: string;
  readonly contact?: 'メールでのご連絡' | '電話でのご連絡' | '希望しない';
  readonly comment?: string;
};

export const fillReservationForm = async (context: SiteContext, input: ReservationInput): Promise<void> => {
  const { screen } = context;
  if (input.date !== undefined) await screen.getByLabel('宿泊日').fill(input.date);
  if (input.term !== undefined) await screen.getByLabel('宿泊数').fill(input.term);
  if (input.headCount !== undefined) await screen.getByLabel('人数').fill(input.headCount);
  if (input.username !== undefined) await screen.getByLabel('氏名').fill(input.username);
  if (input.email !== undefined) await screen.getByLabel('メールアドレス').fill(input.email);
  if (input.tel !== undefined) await screen.getByLabel('電話番号').fill(input.tel);
  if (input.contact !== undefined) await screen.getByLabel('確認のご連絡').selectOption(input.contact);
  if (input.comment !== undefined) await screen.getByLabel('ご要望・ご連絡事項等').fill(input.comment);
};

// プラン名の見出しの後に続く「このプランで予約」を押す。
const planReservationLinkXPath = (planName: string): string =>
  `//h5[normalize-space()="${planName}"]/following::a[normalize-space()="このプランで予約"][1]`;

// 「このプランで予約」を押すと新しいタブで予約画面が開く。そのタブが有効になってから返す。
export const openReservationWindowForPlan = (context: SiteContext, planName: string) =>
  context.browser.waitForPopup(() => context.browser.locator(planReservationLinkXPath(planName)).tap());

export const selectAdditionalPlan = (context: SiteContext, planName: string, selected: boolean): Promise<void> =>
  selected
    ? context.screen.getByRole('checkbox', planName).check()
    : context.screen.getByRole('checkbox', planName).uncheck();

export const confirmReservationContent = (context: SiteContext): Promise<void> =>
  context.screen.getByText('予約内容を確認する').tap();

export const submitReservation = (context: SiteContext): Promise<void> =>
  context.screen.getByText('この内容で予約する').tap();

export const closeReservationDialog = (context: SiteContext): Promise<void> => context.screen.getByText('閉じる').tap();

// 日付ピッカーが開いていれば閉じる。開いていなければ何もしない（参考リポジトリの tryTo に相当）。
export const closeDatePickerIfOpen = (context: SiteContext): Promise<void> =>
  context.screen
    .getByText('閉じる')
    .tap({ timeout: OPTIONAL_CLOSE_TIMEOUT_MS })
    .catch(() => undefined);

// 予約画面の部屋情報（iframe 内）を確認する。
export const expectRoomInformation = (context: SiteContext, roomName: string): Promise<void> =>
  expect(
    context.browser.frameLocator('.embed-responsive-item').locator('h5').filter({ hasText: roomName }),
  ).toBeVisible();

export const expectSuccessDialogMessage = (context: SiteContext, message: string): Promise<void> =>
  expect(context.browser.locator('#success-modal .modal-body').filter({ hasText: message })).toBeVisible();

export const expectTotalBill = (context: SiteContext, amountText: string): Promise<void> =>
  expectElementToContainText(context, '#total-bill', `合計 ${amountText}円（税込み）`);

// 予約を閉じてタブが1つに戻ったことを確認する。
export const expectOnlyOneTabOpen = (context: SiteContext): Promise<void> =>
  expect.poll(() => context.browser.tabs().length).toBe(1);

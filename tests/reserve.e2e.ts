// features/reserve.feature に対応する。
import { test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { dateAfterDays, slashDateAfterDays, toJapaneseFormat } from './support/dates.ts';
import { formatYen, oneNightTotalBillYen, twoNightTotalBillYen } from './support/billing.ts';
import { REGISTERED_USER } from './support/site.ts';
import {
  closeDatePickerIfOpen,
  closeReservationDialog,
  confirmReservationContent,
  expectElementToContainText,
  expectFieldErrorMessage,
  expectFieldValue,
  expectOnlyOneTabOpen,
  expectPageNotToContainText,
  expectPageToContainText,
  expectRoomInformation,
  expectSuccessDialogMessage,
  expectTotalBill,
  fillReservationForm,
  logIn,
  moveToNavigationItem,
  openHomePage,
  openReservationWindowForPlan,
  selectAdditionalPlan,
  submitReservation,
  type SiteContext,
} from './support/steps.ts';

const PLAN_NAME = {
  limitedTimeBenefit: 'お得な特典付きプラン',
  premium: 'プレミアムプラン',
} as const;

const ROOM_NAME = {
  standardTwin: 'スタンダードツイン',
  premiumTwin: 'プレミアムツイン',
} as const;

const REQUIRED_FIELD_MESSAGE = 'このフィールドを入力してください。';
const RESERVATION_COMPLETE_MESSAGE = 'ご来館、心よりお待ちしております。';
const TOMORROW_DAYS = 1;
const TODAY_DAYS = 0;
const PREMIUM_STAY_START_DAYS = 90;
const PREMIUM_NIGHTS = 2;
const LONG_RANGE_DAYS = 91;
const OUT_OF_RANGE_COUNT = '10';
const MAXIMUM_COUNT_MESSAGE = '9以下の値を入力してください。';
const MINIMUM_COUNT_MESSAGE = '1以上の値を入力してください。';
const NONE_LABEL = 'なし';
const PREMIUM_HEAD_COUNT = '4';
const PREMIUM_COMMENT = 'あああ\n\nいいいいいいい\nうう';
const GUEST_NAME = 'テスト太郎';

// 「○日後から○泊」の表示文字列を作る。
const stayPeriodText = (startDays: number, nights: number): string => {
  const start = dateAfterDays(startDays);
  const end = dateAfterDays(startDays + nights);
  return `${toJapaneseFormat(start)} 〜 ${toJapaneseFormat(end)} ${nights}泊`;
};

// 「お得な特典付きプラン」の予約画面を新しいタブで開く。
const openReservationForLimitedTimeBenefitPlan = async (context: SiteContext): Promise<void> => {
  await moveToNavigationItem(context, '宿泊予約');
  await openReservationWindowForPlan(context, PLAN_NAME.limitedTimeBenefit);
};

// 定義済みユーザでログインし、プレミアムプランの予約画面を開く。
const openReservationForPremiumMember = async (context: SiteContext): Promise<void> => {
  await moveToNavigationItem(context, 'ログイン');
  await logIn(context, REGISTERED_USER.premiumMember.email, REGISTERED_USER.premiumMember.password);
  await moveToNavigationItem(context, '宿泊予約');
  await openReservationWindowForPlan(context, PLAN_NAME.premium);
};

test.describe('宿泊予約', () => {
  test('画面表示時の初期値が設定されていること_未ログイン', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await openReservationForLimitedTimeBenefitPlan(context);

    await expectPageToContainText(context, PLAN_NAME.limitedTimeBenefit);
    await expectFieldValue(context, '宿泊日', slashDateAfterDays(TOMORROW_DAYS));
    await expectFieldValue(context, '宿泊数', '1');
    await expectFieldValue(context, '人数', '1');
    await expectPageNotToContainText(context, 'メールアドレス');
    await expectPageNotToContainText(context, '電話番号');

    await fillReservationForm(context, { contact: 'メールでのご連絡' });
    await expectPageToContainText(context, 'メールアドレス');
    await expectPageNotToContainText(context, '電話番号');
    await expectFieldValue(context, 'メールアドレス', '');

    await fillReservationForm(context, { contact: '電話でのご連絡' });
    await expectPageNotToContainText(context, 'メールアドレス');
    await expectPageToContainText(context, '電話番号');
    await expectFieldValue(context, '電話番号', '');

    await expectRoomInformation(context, ROOM_NAME.standardTwin);
  });

  test('画面表示時の初期値が設定されていること_ログイン済み', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await openReservationForPremiumMember(context);

    await expectPageToContainText(context, PLAN_NAME.premium);
    await expectFieldValue(context, '宿泊日', slashDateAfterDays(TOMORROW_DAYS));
    await expectFieldValue(context, '宿泊数', '1');
    await expectFieldValue(context, '人数', '2');
    await expectFieldValue(context, '氏名', '山田一郎');
    await expectPageNotToContainText(context, 'メールアドレス');
    await expectPageNotToContainText(context, '電話番号');

    await fillReservationForm(context, { contact: 'メールでのご連絡' });
    await expectPageToContainText(context, 'メールアドレス');
    await expectPageNotToContainText(context, '電話番号');
    await expectFieldValue(context, 'メールアドレス', REGISTERED_USER.premiumMember.email);

    await fillReservationForm(context, { contact: '電話でのご連絡' });
    await expectPageNotToContainText(context, 'メールアドレス');
    await expectPageToContainText(context, '電話番号');
    await expectFieldValue(context, '電話番号', '01234567891');

    await expectRoomInformation(context, ROOM_NAME.premiumTwin);
  });

  test('入力値が空白でエラーとなること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await openReservationForLimitedTimeBenefitPlan(context);

    await fillReservationForm(context, {
      date: '',
      term: '',
      headCount: '',
      username: GUEST_NAME,
    });

    await expectFieldErrorMessage(context, '#date', REQUIRED_FIELD_MESSAGE);
    await expectFieldErrorMessage(context, '#term', REQUIRED_FIELD_MESSAGE);
    await expectFieldErrorMessage(context, '#head-count', REQUIRED_FIELD_MESSAGE);
  });

  test('不正な入力値でエラーとなること_小', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await openReservationForLimitedTimeBenefitPlan(context);

    await fillReservationForm(context, {
      date: slashDateAfterDays(TODAY_DAYS),
      term: '0',
      headCount: '0',
      username: GUEST_NAME,
    });

    await expectFieldErrorMessage(context, '#date', '翌日以降の日付を入力してください。');
    await expectFieldErrorMessage(context, '#term', MINIMUM_COUNT_MESSAGE);
    await expectFieldErrorMessage(context, '#head-count', MINIMUM_COUNT_MESSAGE);
  });

  test('不正な入力値でエラーとなること_大', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await openReservationForLimitedTimeBenefitPlan(context);

    await fillReservationForm(context, {
      date: slashDateAfterDays(LONG_RANGE_DAYS),
      term: OUT_OF_RANGE_COUNT,
      headCount: OUT_OF_RANGE_COUNT,
      username: GUEST_NAME,
    });
    await closeDatePickerIfOpen(context);

    await expectFieldErrorMessage(context, '#date', '3ヶ月以内の日付を入力してください。');
    await expectFieldErrorMessage(context, '#term', MAXIMUM_COUNT_MESSAGE);
    await expectFieldErrorMessage(context, '#head-count', MAXIMUM_COUNT_MESSAGE);
  });

  test('不正な入力値でエラーとなること_文字列', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await openReservationForLimitedTimeBenefitPlan(context);

    await fillReservationForm(context, {
      date: '12/3//345',
      term: 'a',
      headCount: 'a',
      username: GUEST_NAME,
    });

    await expectFieldErrorMessage(context, '#date', '有効な値を入力してください。');
    await expectFieldErrorMessage(context, '#term', REQUIRED_FIELD_MESSAGE);
    await expectFieldErrorMessage(context, '#head-count', REQUIRED_FIELD_MESSAGE);
  });

  test('不正な入力値でエラーとなること_確定時_メール選択', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await openReservationForLimitedTimeBenefitPlan(context);

    await fillReservationForm(context, {
      username: '',
      contact: 'メールでのご連絡',
      email: '',
    });
    await confirmReservationContent(context);

    await expectFieldErrorMessage(context, '#username', REQUIRED_FIELD_MESSAGE);
    await expectFieldErrorMessage(context, '#email', REQUIRED_FIELD_MESSAGE);
  });

  test('不正な入力値でエラーとなること_確定時_電話選択', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await openReservationForLimitedTimeBenefitPlan(context);

    await fillReservationForm(context, {
      username: '',
      contact: '電話でのご連絡',
      tel: '',
    });
    await confirmReservationContent(context);

    await expectFieldErrorMessage(context, '#username', REQUIRED_FIELD_MESSAGE);
    await expectFieldErrorMessage(context, '#tel', REQUIRED_FIELD_MESSAGE);
  });

  test('宿泊予約が完了すること_未ログイン_初期値', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await openReservationForLimitedTimeBenefitPlan(context);

    await fillReservationForm(context, { username: GUEST_NAME, contact: '希望しない' });
    await confirmReservationContent(context);

    const stayStart = dateAfterDays(TOMORROW_DAYS);
    await expectTotalBill(context, formatYen(oneNightTotalBillYen(stayStart)));
    await expectElementToContainText(context, '#plan-name', PLAN_NAME.limitedTimeBenefit);
    await expectElementToContainText(context, '#term', stayPeriodText(TOMORROW_DAYS, 1));
    await expectElementToContainText(context, '#head-count', '1');
    await expectElementToContainText(context, '#plans', NONE_LABEL);
    await expectElementToContainText(context, '#username', GUEST_NAME);
    await expectElementToContainText(context, '#contact', '希望しない');
    await expectElementToContainText(context, '#comment', NONE_LABEL);

    await submitReservation(context);

    await expectSuccessDialogMessage(context, RESERVATION_COMPLETE_MESSAGE);
    await closeReservationDialog(context);
    await expectOnlyOneTabOpen(context);
  });

  test('宿泊予約が完了すること_ログイン', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await openReservationForPremiumMember(context);

    await fillReservationForm(context, {
      date: slashDateAfterDays(PREMIUM_STAY_START_DAYS),
      term: `${PREMIUM_NIGHTS}`,
      headCount: PREMIUM_HEAD_COUNT,
      contact: 'メールでのご連絡',
      comment: PREMIUM_COMMENT,
    });
    await selectAdditionalPlan(context, '朝食バイキング', true);
    await selectAdditionalPlan(context, '昼からチェックインプラン', true);
    await selectAdditionalPlan(context, 'お得な観光プラン', false);
    await confirmReservationContent(context);

    const stayStart = dateAfterDays(PREMIUM_STAY_START_DAYS);
    await expectTotalBill(context, formatYen(twoNightTotalBillYen(stayStart)));
    await expectElementToContainText(context, '#plan-name', PLAN_NAME.premium);
    await expectElementToContainText(context, '#term', stayPeriodText(PREMIUM_STAY_START_DAYS, PREMIUM_NIGHTS));
    await expectElementToContainText(context, '#head-count', PREMIUM_HEAD_COUNT);
    await expectElementToContainText(context, '#plans', '朝食バイキング');
    await expectElementToContainText(context, '#plans', '昼からチェックインプラン');
    await expect(context.browser.locator('#plans')).not.toContainText('お得な観光プラン');
    await expectElementToContainText(context, '#username', '山田一郎');
    await expectElementToContainText(context, '#contact', `メール：${REGISTERED_USER.premiumMember.email}`);
    await expectElementToContainText(context, '#comment', 'いいいいいいい');

    await submitReservation(context);

    await expectSuccessDialogMessage(context, RESERVATION_COMPLETE_MESSAGE);
    await closeReservationDialog(context);
    await expectOnlyOneTabOpen(context);
  });
});

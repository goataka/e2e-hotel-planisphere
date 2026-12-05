// features/reserve.feature に対応する。
import { test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { formatYen, oneNightTotalBillYen, twoNightTotalBillYen } from './support/billing.ts';
import { dateAfterDays, slashDateAfterDays, toJapaneseFormat } from './support/dates.ts';
import {
  expectElementText,
  expectFieldError,
  expectFieldValue,
  expectNoPageText,
  expectOnlyOneTabOpen,
  expectPageText,
  expectRoomInformation,
  expectSuccessDialogMessage,
  expectTotalBill,
} from './support/checks.ts';
import { typeIntoField } from './support/mechanics.ts';
import { REGISTERED_USER, SITE_PATH } from './support/site.ts';
import type { Agent, Browser } from './support/types.ts';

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
const GUEST_NAME = 'テスト太郎';
const PREMIUM_MEMBER_NAME = '山田一郎';
const NONE_LABEL = 'なし';
const TOMORROW_DAYS = 1;
const TODAY_DAYS = 0;
const PREMIUM_STAY_START_DAYS = 90;
const PREMIUM_NIGHTS = 2;
const LONG_RANGE_DAYS = 91;
const PREMIUM_HEAD_COUNT = '4';
const PREMIUM_COMMENT = 'あああ\n\nいいいいいいい\nうう';

const OPEN_PLAN_GOAL = '「宿泊予約」ページを開き、プラン {planName} の「このプランで予約」ボタンを押す';
const FILL_FORM_GOAL =
  '予約フォームの宿泊日に {date}、宿泊数に {term}、人数に {headCount}、氏名に {username} を入力する';
const CONFIRM_GOAL = '「予約内容を確認する」ボタンを押す';
const SUBMIT_GOAL = '「この内容で予約する」ボタンを押す';
const CLOSE_DIALOG_GOAL = '完了ダイアログの「閉じる」ボタンを押す';
const CLOSE_DATE_PICKER_GOAL = '日付の選択画面が開いていれば「閉じる」ボタンを押す';

// 「○日後から○泊」の表示文字列を作る。
const stayPeriodText = (startDays: number, nights: number): string => {
  const start = dateAfterDays(startDays);
  const end = dateAfterDays(startDays + nights);
  return `${toJapaneseFormat(start)} 〜 ${toJapaneseFormat(end)} ${nights}泊`;
};

// プランの「このプランで予約」を押して開く予約画面（新しいタブ）を、操作対象として有効にする。
const openReservationForPlan = (browser: Browser, agent: Agent, planName: string): Promise<void> =>
  browser
    .waitForPopup(async () => {
      await agent.act(OPEN_PLAN_GOAL, { params: { planName } });
    })
    .then(() => undefined);

test.describe('宿泊予約', () => {
  test.beforeEach(async ({ app }) => {
    await app.open(SITE_PATH.home);
  });

  test('画面表示時の初期値が設定されていること_未ログイン', async ({ agent, browser, screen }) => {
    const page = { browser, screen };
    await openReservationForPlan(browser, agent, PLAN_NAME.limitedTimeBenefit);

    await expectPageText(page, PLAN_NAME.limitedTimeBenefit);
    await expectFieldValue(page, '#date', slashDateAfterDays(TOMORROW_DAYS));
    await expectFieldValue(page, '#term', '1');
    await expectFieldValue(page, '#head-count', '1');
    await expectNoPageText(page, 'メールアドレス');
    await expectNoPageText(page, '電話番号');

    await agent.act('確認のご連絡を「メールでのご連絡」に指定する');
    await expectPageText(page, 'メールアドレス');
    await expectNoPageText(page, '電話番号');
    await expectFieldValue(page, '#email', '');

    await agent.act('確認のご連絡を「電話でのご連絡」に指定する');
    await expectNoPageText(page, 'メールアドレス');
    await expectPageText(page, '電話番号');
    await expectFieldValue(page, '#tel', '');

    await expectRoomInformation(page, ROOM_NAME.standardTwin);
  });

  test(
    '画面表示時の初期値が設定されていること_ログイン済み',
    { session: 'premiumMember' },
    async ({ agent, browser, screen }) => {
      const page = { browser, screen };
      await openReservationForPlan(browser, agent, PLAN_NAME.premium);

      await expectPageText(page, PLAN_NAME.premium);
      await expectFieldValue(page, '#date', slashDateAfterDays(TOMORROW_DAYS));
      await expectFieldValue(page, '#term', '1');
      await expectFieldValue(page, '#head-count', '2');
      await expectFieldValue(page, '#username', PREMIUM_MEMBER_NAME);
      await expectNoPageText(page, 'メールアドレス');
      await expectNoPageText(page, '電話番号');

      await agent.act('確認のご連絡を「メールでのご連絡」に指定する');
      await expectPageText(page, 'メールアドレス');
      await expectNoPageText(page, '電話番号');
      await expectFieldValue(page, '#email', REGISTERED_USER.premiumMember.email);

      await agent.act('確認のご連絡を「電話でのご連絡」に指定する');
      await expectNoPageText(page, 'メールアドレス');
      await expectPageText(page, '電話番号');
      await expectFieldValue(page, '#tel', '01234567891');

      await expectRoomInformation(page, ROOM_NAME.premiumTwin);
    },
  );

  test('入力値が空白でエラーとなること', async ({ agent, browser, screen }) => {
    const page = { browser, screen };
    await openReservationForPlan(browser, agent, PLAN_NAME.limitedTimeBenefit);

    await agent.act(FILL_FORM_GOAL, { params: { date: '', term: '', headCount: '', username: GUEST_NAME } });

    await expectFieldError(page, '#date', REQUIRED_FIELD_MESSAGE);
    await expectFieldError(page, '#term', REQUIRED_FIELD_MESSAGE);
    await expectFieldError(page, '#head-count', REQUIRED_FIELD_MESSAGE);
  });

  test('不正な入力値でエラーとなること_小', async ({ agent, browser, screen }) => {
    const page = { browser, screen };
    await openReservationForPlan(browser, agent, PLAN_NAME.limitedTimeBenefit);

    await agent.act(FILL_FORM_GOAL, {
      params: { date: slashDateAfterDays(TODAY_DAYS), term: '0', headCount: '0', username: GUEST_NAME },
    });

    await expectFieldError(page, '#date', '翌日以降の日付を入力してください。');
    await expectFieldError(page, '#term', '1以上の値を入力してください。');
    await expectFieldError(page, '#head-count', '1以上の値を入力してください。');
  });

  test('不正な入力値でエラーとなること_大', async ({ agent, browser, screen }) => {
    const page = { browser, screen };
    await openReservationForPlan(browser, agent, PLAN_NAME.limitedTimeBenefit);

    await agent.act(FILL_FORM_GOAL, {
      params: { date: slashDateAfterDays(LONG_RANGE_DAYS), term: '10', headCount: '10', username: GUEST_NAME },
    });
    await agent.act(CLOSE_DATE_PICKER_GOAL);

    await expectFieldError(page, '#date', '3ヶ月以内の日付を入力してください。');
    await expectFieldError(page, '#term', '9以下の値を入力してください。');
    await expectFieldError(page, '#head-count', '9以下の値を入力してください。');
  });

  test('不正な入力値でエラーとなること_文字列', async ({ agent, browser, screen }) => {
    const page = { browser, screen };
    await openReservationForPlan(browser, agent, PLAN_NAME.limitedTimeBenefit);

    await agent.act('予約フォームの宿泊日に {date}、氏名に {username} を入力する', {
      params: { date: '12/3//345', username: GUEST_NAME },
    });
    // 数値入力欄へ文字を打つ操作そのものが対象のため、直接操作する（ブラウザは文字を受け付けず空になる）。
    await typeIntoField(browser, '#term', 'a');
    await typeIntoField(browser, '#head-count', 'a');

    await expectFieldError(page, '#date', '有効な値を入力してください。');
    await expectFieldError(page, '#term', REQUIRED_FIELD_MESSAGE);
    await expectFieldError(page, '#head-count', REQUIRED_FIELD_MESSAGE);
  });

  test('不正な入力値でエラーとなること_確定時_メール選択', async ({ agent, browser, screen }) => {
    const page = { browser, screen };
    await openReservationForPlan(browser, agent, PLAN_NAME.limitedTimeBenefit);

    await agent.act(
      '氏名を空にし、確認のご連絡を「メールでのご連絡」に指定し、メールアドレスを空にして、「予約内容を確認する」ボタンを押す',
    );

    await expectFieldError(page, '#username', REQUIRED_FIELD_MESSAGE);
    await expectFieldError(page, '#email', REQUIRED_FIELD_MESSAGE);
  });

  test('不正な入力値でエラーとなること_確定時_電話選択', async ({ agent, browser, screen }) => {
    const page = { browser, screen };
    await openReservationForPlan(browser, agent, PLAN_NAME.limitedTimeBenefit);

    await agent.act(
      '氏名を空にし、確認のご連絡を「電話でのご連絡」に指定し、電話番号を空にして、「予約内容を確認する」ボタンを押す',
    );

    await expectFieldError(page, '#username', REQUIRED_FIELD_MESSAGE);
    await expectFieldError(page, '#tel', REQUIRED_FIELD_MESSAGE);
  });

  test('宿泊予約が完了すること_未ログイン_初期値', async ({ agent, browser, screen }) => {
    const page = { browser, screen };
    await openReservationForPlan(browser, agent, PLAN_NAME.limitedTimeBenefit);

    await agent.act(
      '氏名に {username} を入力し、確認のご連絡を「希望しない」に指定して、「予約内容を確認する」ボタンを押す',
      { params: { username: GUEST_NAME } },
    );

    const stayStart = dateAfterDays(TOMORROW_DAYS);
    await expectTotalBill(page, formatYen(oneNightTotalBillYen(stayStart)));
    await expectElementText(page, '#plan-name', PLAN_NAME.limitedTimeBenefit);
    await expectElementText(page, '#term', stayPeriodText(TOMORROW_DAYS, 1));
    await expectElementText(page, '#head-count', '1');
    await expectElementText(page, '#plans', NONE_LABEL);
    await expectElementText(page, '#username', GUEST_NAME);
    await expectElementText(page, '#contact', '希望しない');
    await expectElementText(page, '#comment', NONE_LABEL);

    await agent.act(SUBMIT_GOAL);
    await expectSuccessDialogMessage(page, RESERVATION_COMPLETE_MESSAGE);
    await agent.act(CLOSE_DIALOG_GOAL);
    await expectOnlyOneTabOpen(page);
  });

  test('宿泊予約が完了すること_ログイン', { session: 'premiumMember' }, async ({ agent, browser, screen }) => {
    const page = { browser, screen };
    await openReservationForPlan(browser, agent, PLAN_NAME.premium);

    await agent.act(FILL_FORM_GOAL, {
      params: {
        date: slashDateAfterDays(PREMIUM_STAY_START_DAYS),
        term: `${PREMIUM_NIGHTS}`,
        headCount: PREMIUM_HEAD_COUNT,
        username: PREMIUM_MEMBER_NAME,
      },
    });
    await agent.act('確認のご連絡を「メールでのご連絡」に指定し、ご要望・ご連絡事項等に {comment} を入力する', {
      params: { comment: PREMIUM_COMMENT },
    });
    await agent.act(
      '追加プランの「朝食バイキング」と「昼からチェックインプラン」にチェックを入れ、「お得な観光プラン」のチェックを外して、「予約内容を確認する」ボタンを押す',
    );

    const stayStart = dateAfterDays(PREMIUM_STAY_START_DAYS);
    await expectTotalBill(page, formatYen(twoNightTotalBillYen(stayStart)));
    await expectElementText(page, '#plan-name', PLAN_NAME.premium);
    await expectElementText(page, '#term', stayPeriodText(PREMIUM_STAY_START_DAYS, PREMIUM_NIGHTS));
    await expectElementText(page, '#head-count', PREMIUM_HEAD_COUNT);
    await expectElementText(page, '#plans', '朝食バイキング');
    await expectElementText(page, '#plans', '昼からチェックインプラン');
    await expect(browser.locator('#plans')).not.toContainText('お得な観光プラン');
    await expectElementText(page, '#username', PREMIUM_MEMBER_NAME);
    await expectElementText(page, '#contact', `メール：${REGISTERED_USER.premiumMember.email}`);
    await expectElementText(page, '#comment', 'いいいいいいい');

    await agent.act(SUBMIT_GOAL);
    await expectSuccessDialogMessage(page, RESERVATION_COMPLETE_MESSAGE);
    await agent.act(CLOSE_DIALOG_GOAL);
    await expectOnlyOneTabOpen(page);
  });
});

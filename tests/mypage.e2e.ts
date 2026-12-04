// features/mypage.feature と features/mypage-new.feature に対応する。
import { test } from '@e2e-dev/web';
import { expect } from 'e2e';
import {
  acceptDialogsAndRecordMessages,
  confirmIconSettings,
  deleteAccount,
  expectCurrentPage,
  expectIconBorderColor,
  expectIconDisplayed,
  expectIconErrorMessage,
  expectIconWidth,
  expectMyPageProfile,
  fillSignupForm,
  logIn,
  moveToNavigationItem,
  openHomePage,
  openIconSettings,
  saveHtmlSnapshot,
  setIconBorderColor,
  setIconZoom,
  submitSignupForm,
  takeEvidenceScreenshot,
  type SiteContext,
  uploadIconImage,
} from './support/steps.ts';
import { REGISTERED_USER, SITE_PATH, UPLOAD_FILE } from './support/site.ts';

const NEW_MEMBER = {
  email: 'new-user@example.com',
  password: '11111111',
  username: '田中花子',
  address: '神奈川県横浜市港区',
  tel: '09876543211',
  gender: '女性',
  birthday: '01-01-2000',
  displayedBirthday: '2000年1月1日',
  notification: '受け取らない',
} as const;

const ICON_ZOOM_PERCENT = 80;
const ICON_WIDTH_PIXELS = 65;
const ICON_BORDER_COLOR = '#000000';
const WITHDRAWAL_COMPLETE_MESSAGE = '退会処理を完了しました。ご利用ありがとうございました。';
const ICON_IMAGE_TYPE_ERROR = '画像ファイルを選択してください。';
const ICON_SIZE_ERROR = 'ファイルサイズは10KB以下にしてください。';

// 新規ユーザを登録する（マイページに遷移するまで）。
const registerNewMember = async (context: SiteContext): Promise<void> => {
  await moveToNavigationItem(context, '会員登録');
  await fillSignupForm(context, {
    email: NEW_MEMBER.email,
    password: NEW_MEMBER.password,
    passwordConfirmation: NEW_MEMBER.password,
    username: NEW_MEMBER.username,
    rank: '一般会員',
    address: NEW_MEMBER.address,
    tel: NEW_MEMBER.tel,
    gender: '女性',
    birthday: NEW_MEMBER.birthday,
    notification: '受け取らない',
  });
  await submitSignupForm(context);
};

test.describe('マイページ（定義済みユーザ）', () => {
  test.each([
    {
      email: REGISTERED_USER.premiumMember.email,
      password: REGISTERED_USER.premiumMember.password,
      rank: 'プレミアム会員',
      username: '山田一郎',
      address: '東京都豊島区池袋',
      tel: '01234567891',
      gender: '男性',
      birthday: '未登録',
      notification: '受け取る',
    },
    {
      email: REGISTERED_USER.normalMember.email,
      password: REGISTERED_USER.normalMember.password,
      rank: '一般会員',
      username: '松本さくら',
      address: '神奈川県横浜市鶴見区大黒ふ頭',
      tel: '未登録',
      gender: '女性',
      birthday: '2000年4月1日',
      notification: '受け取らない',
    },
    {
      email: 'jun@example.com',
      password: 'pa55w0rd!',
      rank: 'プレミアム会員',
      username: '林潤',
      address: '大阪府大阪市北区梅田',
      tel: '01212341234',
      gender: 'その他',
      birthday: '1988年12月17日',
      notification: '受け取らない',
    },
    {
      email: 'yoshiki@example.com',
      password: 'pass-pass',
      rank: '一般会員',
      username: '木村良樹',
      address: '未登録',
      tel: '01298765432',
      gender: '未登録',
      birthday: '1992年8月31日',
      notification: '受け取る',
    },
  ])('定義済みユーザの情報が表示されること（$email）', async (row, { app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await moveToNavigationItem(context, 'ログイン');

    await logIn(context, row.email, row.password);

    await expectCurrentPage(context, SITE_PATH.mypage);
    await expectMyPageProfile(context, row);
  });
});

test.describe('マイページ（新規登録したユーザ）', () => {
  test.beforeEach(async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openHomePage(context);
    await registerNewMember(context);
  });

  test('新規登録したユーザが削除できること', async ({ browser, screen }) => {
    const context = { browser, screen };
    const dialogMessages = await acceptDialogsAndRecordMessages(context);

    await deleteAccount(context);

    await expect.poll(() => dialogMessages).toContain(WITHDRAWAL_COMPLETE_MESSAGE);
    await expectCurrentPage(context, SITE_PATH.home);
  });

  test('設定したアイコンがマイページに表示されること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openIconSettings(context);
    await uploadIconImage(context, UPLOAD_FILE.imageUnder10Kilobytes);
    await setIconZoom(context, ICON_ZOOM_PERCENT);
    await setIconBorderColor(context, ICON_BORDER_COLOR);
    await confirmIconSettings(context);

    await expectIconDisplayed(context);
    await takeEvidenceScreenshot(context, 'アイコンが存在する');
    await saveHtmlSnapshot(context, 'アイコンが存在する');
    await expectIconWidth(context, ICON_WIDTH_PIXELS);
    await expectIconBorderColor(context, ICON_BORDER_COLOR);
  });

  test('新規登録したユーザの情報が表示されること', async ({ browser, screen }) => {
    const context = { browser, screen };

    await expectCurrentPage(context, SITE_PATH.mypage);
    await expectMyPageProfile(context, {
      email: NEW_MEMBER.email,
      username: NEW_MEMBER.username,
      rank: '一般会員',
      address: NEW_MEMBER.address,
      tel: NEW_MEMBER.tel,
      gender: NEW_MEMBER.gender,
      birthday: NEW_MEMBER.displayedBirthday,
      notification: NEW_MEMBER.notification,
    });
  });

  test('アイコン設定で画像以外のファイルはエラーとなること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openIconSettings(context);

    await uploadIconImage(context, UPLOAD_FILE.textFile);

    await expectIconErrorMessage(context, ICON_IMAGE_TYPE_ERROR);
  });

  test('アイコン設定で10KBを越えるファイルはエラーとなること', async ({ app, browser, screen }) => {
    const context = { app, browser, screen };
    await openIconSettings(context);

    await uploadIconImage(context, UPLOAD_FILE.imageOver10Kilobytes);

    await expectIconErrorMessage(context, ICON_SIZE_ERROR);
  });
});

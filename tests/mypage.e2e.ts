// features/mypage.feature と features/mypage-new.feature に対応する。
import { test } from '@e2e-dev/web';
import { credentials, expect } from 'e2e';
import { expectElementText, expectMyPageProfile, expectPageUrl } from './support/checks.ts';
import { NEW_MEMBER, NEW_MEMBER_SIGNUP_PARAMS, SIGN_IN_GOAL, SIGNUP_GOAL } from './support/goals.ts';
import {
  acceptDialogsAndRecordMessages,
  attachIconImage,
  expectIconBorderColor,
  expectIconWidth,
  saveHtmlSnapshot,
  setIconBorderColor,
  setIconZoom,
} from './support/mechanics.ts';
import { REGISTERED_USER, SITE_PATH, UPLOAD_FILE } from './support/site.ts';

const ICON_ZOOM_PERCENT = 80;
// サイトは拡大率の値をそのまま画像の幅（px）にする。
const ICON_WIDTH_PIXELS = 80;
const ICON_BORDER_COLOR = '#000000';
const WITHDRAWAL_COMPLETE_MESSAGE = '退会処理を完了しました。ご利用ありがとうございました。';
const ICON_IMAGE_TYPE_ERROR = '画像ファイルを選択してください。';
const ICON_SIZE_ERROR = 'ファイルサイズは10KB以下にしてください。';

test.describe('マイページ（定義済みユーザ）', () => {
  test.beforeEach(async ({ app }) => {
    await app.open(SITE_PATH.home);
  });

  test.each([
    {
      email: REGISTERED_USER.premiumMember.email,
      credentialName: 'premiumMember',
      password: '',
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
      credentialName: 'normalMember',
      password: '',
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
      credentialName: null,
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
      credentialName: null,
      password: 'pass-pass',
      rank: '一般会員',
      username: '木村良樹',
      address: '未登録',
      tel: '01298765432',
      gender: '未登録',
      birthday: '1992年8月31日',
      notification: '受け取る',
    },
  ])('定義済みユーザの情報が表示されること（$email）', async (row, { agent, browser, screen }) => {
    // 設定ファイルの会員はシークレットとして渡す。平文で渡すと伏せ字の文字列が入力されてしまう。
    const pass = row.credentialName ? credentials.user(row.credentialName).password : row.password;
    await agent.act(SIGN_IN_GOAL, { params: { email: row.email, pass } });

    await expectPageUrl({ browser, screen }, SITE_PATH.mypage);
    await expectMyPageProfile({ browser, screen }, row);
  });
});

test.describe('マイページ（新規登録したユーザ）', () => {
  test.beforeEach(async ({ agent, app }) => {
    await app.open(SITE_PATH.home);
    await agent.act(SIGNUP_GOAL, { params: NEW_MEMBER_SIGNUP_PARAMS });
  });

  test('新規登録したユーザが削除できること', async ({ agent, browser, screen }) => {
    const dialogMessages = await acceptDialogsAndRecordMessages(browser);

    await agent.act('マイページの「退会する」ボタンを押す');

    await expect.poll(() => dialogMessages).toContain(WITHDRAWAL_COMPLETE_MESSAGE);
    await expectPageUrl({ browser, screen }, SITE_PATH.home);
  });

  test('設定したアイコンがマイページに表示されること', async ({ agent, browser, screen }) => {
    await agent.act('マイページの「アイコン設定」を開く');
    // ズーム・枠線色・画像添付はこの画面の低レベルな操作そのものが対象のため、直接操作する。
    await attachIconImage(screen, UPLOAD_FILE.imageUnder10Kilobytes);
    await setIconZoom(browser, ICON_ZOOM_PERCENT);
    await setIconBorderColor(browser, ICON_BORDER_COLOR);
    await agent.act('アイコン設定の「確定」ボタンを押す');

    await expect(browser.locator('.img-thumbnail')).toBeVisible();
    await saveHtmlSnapshot(browser, 'アイコンが存在する');
    await expectIconWidth(browser, ICON_WIDTH_PIXELS);
    await expectIconBorderColor(browser, ICON_BORDER_COLOR);
  });

  test('新規登録したユーザの情報が表示されること', async ({ browser, screen }) => {
    await expectPageUrl({ browser, screen }, SITE_PATH.mypage);
    await expectMyPageProfile(
      { browser, screen },
      {
        email: NEW_MEMBER.email,
        username: NEW_MEMBER.username,
        rank: NEW_MEMBER.rank,
        address: NEW_MEMBER.address,
        tel: NEW_MEMBER.tel,
        gender: NEW_MEMBER.gender,
        birthday: NEW_MEMBER.displayedBirthday,
        notification: NEW_MEMBER.notification,
      },
    );
  });

  test('アイコン設定で画像以外のファイルはエラーとなること', async ({ agent, browser, screen }) => {
    await agent.act('マイページの「アイコン設定」を開く');

    await attachIconImage(screen, UPLOAD_FILE.textFile);

    await expectElementText({ browser, screen }, '.invalid-feedback', ICON_IMAGE_TYPE_ERROR);
  });

  test('アイコン設定で10KBを越えるファイルはエラーとなること', async ({ agent, browser, screen }) => {
    await agent.act('マイページの「アイコン設定」を開く');

    await attachIconImage(screen, UPLOAD_FILE.imageOver10Kilobytes);

    await expectElementText({ browser, screen }, '.invalid-feedback', ICON_SIZE_ERROR);
  });
});

// 対象サイト「HOTEL PLANISPHERE」の URL・パス・テストデータ。

export const SITE_ORIGIN = 'https://hotel-example-site.takeyaqa.dev';

export const SITE_PATH = {
  home: '/ja/index.html',
  login: '/ja/login.html',
  mypage: '/ja/mypage.html',
  signup: '/ja/signup.html',
  plans: '/ja/plans.html',
} as const;

// 定義済みユーザ（ログインで使用する）。
export const REGISTERED_USER = {
  premiumMember: {
    email: 'ichiro@example.com',
    password: 'password',
  },
  normalMember: {
    email: 'sakura@example.com',
    password: 'pass1234',
  },
} as const;

// リポジトリ直下 data/ に配置するアップロード用ファイル（e2e の仕様上、プロジェクトからの相対パス）。
export const UPLOAD_FILE = {
  imageUnder10Kilobytes: 'data/under10kb.png',
  imageOver10Kilobytes: 'data/over10kb.png',
  textFile: 'data/dummy.txt',
} as const;

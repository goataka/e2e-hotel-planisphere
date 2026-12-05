// エージェントに渡す操作のゴール（指示文）と、そのパラメーター。
// 指示文の {名前} は params から渡された値に置き換わる。
// パラメーター名に「password」を含めない。プレミアム会員のパスワードが「password」のため、
// シークレットの伏せ字処理で指示文中の文字列まで <secret:...> に置き換わってしまう。

export const SIGN_IN_GOAL =
  'ナビゲーションの「ログイン」を開き、メールアドレス {email} とパスワード {pass} でログインする';

export const SIGNUP_GOAL =
  '会員登録ページを開き、メールアドレスに {email}、パスワードに {pass}、パスワード（確認）に {passConfirmation}、氏名に {username}、住所に {address}、電話番号に {tel}、生年月日に {birthday} を入力し、会員ランクを {rank}、性別を {gender}、お知らせを {notification} に指定して「登録」ボタンを押す';

export const NEW_MEMBER = {
  email: 'new-user@example.com',
  password: '11111111',
  username: '田中花子',
  address: '神奈川県横浜市港区',
  tel: '09876543211',
  // 日付入力欄（type=date）の値は ISO 形式で渡す。
  birthday: '2000-01-01',
  displayedBirthday: '2000年1月1日',
  gender: '女性',
  rank: '一般会員',
  notification: '受け取らない',
} as const;

export const NEW_MEMBER_SIGNUP_PARAMS = {
  email: NEW_MEMBER.email,
  pass: NEW_MEMBER.password,
  passConfirmation: NEW_MEMBER.password,
  username: NEW_MEMBER.username,
  address: NEW_MEMBER.address,
  tel: NEW_MEMBER.tel,
  birthday: NEW_MEMBER.birthday,
  rank: NEW_MEMBER.rank,
  gender: NEW_MEMBER.gender,
  notification: NEW_MEMBER.notification,
} as const;

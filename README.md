# e2e-hotel-planisphere

## 概要

- 対象サイト：[HOTEL PLANISPHERE - 自動化練習サイト](https://hotel-example-site.takeyaqa.dev/ja/)
- シナリオ：Gherkin 形式のシナリオ
  - 出典：[testplanisphere/hotel-example-webdriverio-ja](https://github.com/testplanisphere/hotel-example-webdriverio-ja/)
- 参考実装：[codeceptjs-hotel-planisphere](https://github.com/goataka/codeceptjs-hotel-planisphere)
  - 種類：CodeceptJS 版
- テストライブラリ：[e2e](https://e2e.com/docs)
  - ソース：[e2e-inc/e2e](https://github.com/e2e-inc/e2e)
- 言語：TypeScript
- Node.js：22.22.3 以上、または 24.8.0 以上
- AI エージェント：Claude Code（`@e2e-dev/acp` 経由、API キー不要）

## フォルダ構成

- [e2e.config.ts](./e2e.config.ts)
  - 対象サイト、ブラウザ、画面サイズ、証跡の設定
- tests
  - `*.e2e.ts`：機能ごとのテスト
  - `auth.setup.e2e.ts`：会員ごとにサインインし、セッションを保存する
  - support
    - `goals.ts`：`agent.act` に渡す操作の指示文
    - `checks.ts`：`expect` による画面の確認
    - `mechanics.ts`：アイコン画像のズームや枠線など、低レベルな操作
    - `billing.ts`、`dates.ts`：料金と日付の計算
    - `site.ts`、`types.ts`：サイトの情報と型
- data
  - アップロードに使うファイル
- .github/workflows
  - lint のワークフロー（e2e は GitHub Actions では実行しない）

## テストの対応表

- ログイン：[login.e2e.ts](./tests/login.e2e.ts)
- 会員登録：[signup.e2e.ts](./tests/signup.e2e.ts)
- マイページ：[mypage.e2e.ts](./tests/mypage.e2e.ts)
- 宿泊プラン一覧：[plan.e2e.ts](./tests/plan.e2e.ts)
- 宿泊予約：[reserve.e2e.ts](./tests/reserve.e2e.ts)

## セットアップ

- 依存関係をインストールする
  - `pnpm install`
- Claude Code にサインインする
  - `claude` を実行して、Claude のアカウントでログインする
  - `agent.act` はこのログインを使うため、API キーは不要
- 環境変数（任意）
  - `PREMIUM_MEMBER_PASSWORD`、`NORMAL_MEMBER_PASSWORD`：定義済み会員のパスワードを上書きする
  - `APP_URL`：対象サイトの URL を上書きする
- ブラウザを取得する
  - Linux では依存ライブラリも入れる
  - `pnpm exec e2e-web install chromium --with-deps`

## テスト実行

- 全テストを実行する
  - `pnpm test`
- ファイルを指定して、ブラウザを表示して実行する
  - `pnpm exec e2e run tests/login.e2e.ts --headed`
- 実行されるテストの一覧を表示する
  - `pnpm exec e2e list`
- 対象サイトの URL を変える
  - `APP_URL=https://example.com pnpm test`
- 会員のセッションについて
  - `auth.setup.e2e.ts` が会員ごとにサインインし、結果を保存する
  - 保存したセッションは `{ session: 'premiumMember' }` などの指定で再利用する
  - 先に `auth.setup.e2e.ts` が実行されるように `pnpm test` で全体を実行する

## 自動チェック

- すべてのチェックを実行する
  - `pnpm run lint`
- 項目ごとのチェック
  - `lint:markdown`：markdownlint
  - `lint:actionlint`：node-actionlint
  - `lint:secrets`：secretlint
  - `lint:format`：prettier
  - `lint:typecheck`：TypeScript の型チェック
- コミット前
  - husky と lint-staged で、変更したファイルだけを確認する

## codeceptjs 版との違い

- 記法
  - Gherkin の `features` は使わない
  - シナリオ名は `test` と `describe` の名前として残す
- ステップ定義
  - `step_definitions` の手順は `agent.act` の指示文（`tests/support/goals.ts`）に移す
  - 画面の確認は `tests/support/checks.ts` に移す
  - 料金計算は `tests/support/billing.ts` に移す
- AI エージェント
  - 画面操作の手順は `agent.act` に自然言語で渡し、値は `params` で差し込む
  - エージェントは Claude Code（`claudeCode()`）が担当する
  - Claude のプランの利用枠を使う（API の従量課金ではない）
  - 値の確認は `expect` で決定的に行い、画面の文言や料金は厳密に比べる
  - 画面の細かい操作（アイコンのズームや枠線など）は `mechanics.ts` で直接行う
- 新しいタブ
  - 予約画面は `browser.waitForPopup` で取得する
- ダイアログ
  - 退会時の確認は `browser.onDialog` で記録し、承諾する
- 日曜の料金
  - 参考版の判定 `getDay() === 7` は到達しないため、日曜 `0` に修正する
  - 実際のサイトの料金と合うか、初回実行で確認する

## 注意

- 初回の実行では、`agent.act` の指示文と期待値がサイトの実際の表示と合うかを確認する
- `agent.act` は Claude Code を呼び出すため、実行のたびに利用枠と時間を使う
- e2e は GitHub Actions では実行しない。Claude Code にログインした環境で手元から `pnpm test` を実行する
- 実行結果は AI の操作に左右されうるため、失敗時はトレースで操作の内容を確認する
- 録画とトレースは成功時も残すため、保存先の容量に注意する
- e2e は実行時に匿名の利用状況を送信する。停止する場合は `pnpm exec e2e telemetry disable` を実行する

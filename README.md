# 雀鬼録

雀鬼録は麻雀成績管理アプリケーションです。

# クイックスタート

## 前提条件

- Node.js（バージョンは[package.json](package.json)を参照）
- macOS 14 以降（Apple silicon）または Linux（glibc 2.35 以降）

## リポジトリのクローン

```shell
git clone https://github.com/h8570rg/jankiroku.git
cd jankiroku
pnpm install
```

## ローカル Supabase

リモートの Supabase プロジェクトは**本番（prd）のみ**です。開発はすべてローカル Supabase で行います。

```shell
pnpm run supabase:start
```

- worktree（ブランチ）ごとに別の DB が起動します。接続先は `.env.local` に書き出されるので、手で設定する必要はありません
- 各サービスの URL（Studio・Mailpit など）は `pnpm run supabase:status` で確認します
- Claude Code のセッションが終わると、その worktree の DB は削除されます。次の作業は `pnpm run supabase:start` から始めます
- 残っている DB は `pnpm exec supabase stack list` で確認し、`pnpm exec supabase stack destroy --yes --stack-id <id>` で消します
- 本番のメールテンプレートは、Supabase の管理画面で `supabase/templates/` のファイルを設定します

## 基本方針

| 作業               | 使うもの                                 |
| ------------------ | ---------------------------------------- |
| 普段のアプリ開発   | ローカル Supabase                        |
| DB（スキーマ）変更 | ローカル Supabase                        |
| E2E                | ローカル Supabase（実行のたび DB reset） |

**prd の Studio / SQL Editor ではスキーマを変更しないでください。**  
変更は必ず local → migration → コミット → main へ merge（CI が prd へ `db push`）します。

## アプリケーションの起動

```shell
pnpm run dev
```

アプリ: 起動時に表示される URL

## ローカルでのログイン

ローカルではメールのログインコードでログインします（Google ログインはローカルでは使えません）。メールは実際には送られず、ローカルの Mailpit に届きます。

1. ログイン画面でメールアドレスを入力し、コードを送信する
2. `pnpm run supabase:status` を実行し、表示される `MAILPIT_URL` をブラウザで開く
3. 届いたメールに書かれた 6 桁のコードを入力する（有効期限は 10 分）

メールアドレスは何でも構いません。シードのユーザー（`test@example.com`・`alice@example.com` など。`supabase/seed.sql` を参照）を使うと、登録済みのデータでログインできます。

# データベーススキーマの変更

## 流れ

```text
1. ローカル Supabase を起動する
2. ローカルでスキーマを変更（ローカル Studio または SQL）
3. migration を作成（diff または手書き）
4. reset で再現確認 + 型更新
5. コミット
6. `main` への merge で CI が prd へ `db push`
```

## 手順

### 1. ローカルを起動する

```shell
pnpm run supabase:start
```

```shell
pnpm run dev
```

ローカル Studio の URL は `pnpm run supabase:status` の `STUDIO_URL` で確認します。

### 2. スキーマを変更する

- **ローカル Studio** の Table Editor / SQL Editor で変更する  
  または
- SQL を手書きする:

```shell
pnpm run supabase:migration -- <descriptive_name>
# → supabase/migrations/<timestamp>_<descriptive_name>.sql を編集
```

### 3. マイグレーションファイルを作る（Studio で変えた場合）

```shell
pnpm run supabase:diff -- -f <descriptive_name>
```

ローカル DB と既存 migrations の差が `supabase/migrations/` に保存されます。

### 4. 再現確認と型更新

```shell
pnpm run supabase:reset
pnpm run supabase:type
```

### 5. コミット

少なくとも次をコミットします。

- `supabase/migrations/`
- 更新していれば `lib/database.types.ts`

### 6. prd への適用

スキーマ変更は local で確定した migration だけを当てる。PR 中のスキーマ検証は local で行う。

`main` への push で GitHub Actions（`.github/workflows/production.yaml`）が本番プロジェクトへ `db push` する。

CI が使えない緊急時だけ、手元から（**本番に直接適用されるので注意**。`supabase:link` では対話的にプロジェクトを選択する）:

```shell
pnpm run supabase:login
pnpm run supabase:link
pnpm run supabase:push
```

## よく使うコマンド

| コマンド                                | 用途                                             |
| --------------------------------------- | ------------------------------------------------ |
| `pnpm run supabase:start`               | ローカル Supabase 起動                           |
| `pnpm run supabase:stop`                | 停止                                             |
| `pnpm run supabase:destroy`             | この worktree のスタックを削除（データも消える） |
| `pnpm run supabase:env`                 | `.env.local` を書き直す                          |
| `pnpm run supabase:reset`               | migrations + seed で作り直し                     |
| `pnpm run supabase:migration -- <name>` | 空の migration を作成                            |
| `pnpm run supabase:diff -- -f <name>`   | ローカル DB の差分から migration 作成            |
| `pnpm run supabase:type`                | ローカル DB から型生成                           |
| `pnpm run supabase:push`                | linked の **prd** へ migration 適用              |

# E2Eテスト

ローカル Supabase に対して実行します。  
**実行のたびに DB が reset され、ローカルのデータは seed 初期状態に戻ります。**

## セットアップ

```shell
pnpm exec playwright install chromium   # 初回のみ
pnpm run supabase:start
```

## テストの実行

```shell
pnpm run test:e2e
# または
pnpm run test:e2e:ui
```

停止（任意）:

```shell
pnpm run supabase:stop
```

手動で seed に戻す:

```shell
pnpm run supabase:reset
```

## テストユーザー

| 項目           | 値                 |
| -------------- | ------------------ |
| メールアドレス | `test@example.com` |
| パスワード     | `password123`      |
| 表示名         | テストユーザー     |
| 表示ID         | testuser           |

テストユーザーは `supabase/seed.sql` で定義されています。

## 構成

```
e2e/
├── auth.setup.ts   # 認証セットアップ（ログインしてセッションを保存）
├── auth.spec.ts    # ログイン・ログアウトのテスト
└── .auth/          # セッション情報の保存先（.gitignore済み）
playwright.config.ts  # Playwright設定
```

## 仕組み

- Playwright の `webServer` が Next.js を起動します（同じ worktree で `pnpm run dev` が動いていると起動できません）
- `global-setup` で毎回 DB を reset します
- `auth.setup.ts` がテスト用ユーザーでログインし、セッションを保存します

# CI

PR ごとに GitHub Actions（`.github/workflows/ci.yaml`）で次の 3 つを実行します。すべて成功しないと merge できません。

| ジョブ       | 内容                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------- |
| `check`      | lint・型チェック・単体テスト                                                                            |
| `migrations` | 空の DB に全 migration と seed を適用し、`lib/database.types.ts` が最新か確認する                       |
| `e2e`        | ローカル Supabase を起動して E2E を実行する。レポートは Actions の実行結果から 7 日間ダウンロードできる |

# 本番への公開

`main` に merge すると CI が prd へ `db push` し、成功するとアプリが自動で公開されます（Vercel の Deployment Checks）。

- DB はアプリより先に更新されます。使用中の列の削除など、動いているアプリを壊す変更は 2 回の PR に分けます（使うのをやめて公開 → 削除）
- 問題が起きたら Vercel の Instant Rollback でアプリを戻します。DB は戻りません

# リンク

- [Local development workflow](https://supabase.com/docs/guides/local-development/cli-workflows)
- [Database migrations](https://supabase.com/docs/guides/deployment/database-migrations)
- [supabase](https://supabase.com/docs)
- [Figma（デザイン・アイコン）](https://www.figma.com/design/UCGzyKbyKlVmgoAqUcFjKH/%E9%9B%80%E9%AC%BC%E9%8C%B2?node-id=32-178&t=ov1wYg4v7PxchOs7-11)

# 用語

## 人の表現

「プレイヤー」「自分」「認証ユーザー」を、コード上で明確に使い分ける。

| コード         | 意味                                                                                                                         | ID                                      | 主な型                                   |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ---------------------------------------- |
| `User`         | Supabase の認証ユーザー（`auth.users` の 1 行）。メアド・パスワード・OAuth など認証情報を持つ主体                            | `userId`（`auth.users.id` 専用）        | `User` (`SupabaseUser` の再エクスポート) |
| `UserProfile`  | ログインしている自分。登録済みの profile。`(main)` 配下の layout で未登録時は `/register` へ redirect されるため必ず登録済み | `userProfile.id` / `userProfileId`      | `UserProfile`                            |
| `Player`       | 画面に出せる人（マッチ・フレンド・検索・ゲスト）。マッチ専用の別名ではない。実体は profile                                   | 文脈に合わせて `playerId` / `profileId` | `Player`                                 |
| `MatchPlayer`  | マッチの参加者個別の試合成績を伴うプレイヤー                                                                                 | `player.id`（`profiles.id`）            | `Player & MatchStats`                    |
| `Guest`        | `profiles.user_id IS NULL` のプレイヤー。`auth.users` とは紐付かない非ログインユーザー                                       | `playerId` / `profileId`                | （`Player` のうちゲスト相当）            |
| `Profile` (DB) | `public.profiles` の行。未登録で `name` が null のこともある。`Player` も `UserProfile` もここから派生する                   | `profileId`                             | DB レイヤーの語彙                        |

`playerId` と `profileId` はどちらも `profiles.id`。フレンド・アカウント文脈では `profileId`、マッチ文脈では `playerId` を使う。`userId` を `profiles.id` に使わない。

### `user` と `current`

`user` は「人」の総称ではなく、認証された自分。接頭語として使うなら、自分が持っているものにだけ付ける。

- 使う: `user`, `userId`, `userProfile`, `userProfileId`
- 使わない: `userPlayer`（所有が成立しない）

`current` は「ログインしている自分」ではない。目の前に対比があるときだけ使う。SQL の `current_profile_id()` はセッションスコープの Postgres 慣用なので、DB 側はそのままにする。

自分をリストから探すときは新しい名前を作らない。同一性で引き、結果はただの `player` とする。

```ts
const player = match.players.find((p) => p.id === userProfile.id);
```

id だけ渡すなら props 名は `userProfileId`。

### 関数

| 関数                       | 返すもの                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------ |
| `getUser()`                | 認証ユーザー（`auth.getUser` に合わせる）。登録ユーザーの `profiles.id` も `user.id` |
| `getUserProfile()`         | 自分の `UserProfile`                                                                 |
| `getNullableUserProfile()` | 未登録の可能性がある自分。なければ `null`                                            |
| `updateUserProfile()`      | 自分のプロフィール更新                                                               |

相手を取る関数の引数は、フレンドなら `profileId`、マッチなら `playerId`。

### 使い分けの原則

- 自分のオブジェクトは `userProfile`。自分の id は `user.id`（`userProfile.id` と同じ）。props で渡すなら `userProfileId`
- リストの要素は `player` / `friend`。任意の profiles 行（DB 寄りの話）は `profile`
- 「他のプレイヤー」「マッチ参加者」「フレンド」「検索結果」を扱うところでは `Player` を使う（ゲストを含むので `displayId` / `avatarUrl` は optional）
- `UserProfile` は `Player` の structural subtype なので、自分を「プレイヤー」として渡すときは変換不要
- `User` は認証関係 (`getUser`, `auth.uid()`, OAuth フローなど) でのみ使用する
- 「ゲストプレイヤーを作る」など内部実装で guest を意識する箇所では `createGuestPlayer` のように `guest` を明示する。UI 層では「プレイヤー作成」と表現する

## その他

| コード | 意味     |
| ------ | -------- |
| match  | 成績表   |
| game   | 半荘     |
| score  | ポイント |
| points | 点数     |
| result | 収支     |

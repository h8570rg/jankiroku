---
name: form-error-display
description: フォームのエラー文の出し方（FieldError / fieldErrorVariants の span / ErrorMessage の使い分け）。フォームや入力欄を追加・変更するとき、バリデーションエラーの表示を書く・直す・レビューするときに使う。
---

# フォームのエラー表示

## 使い分け

「そのエラーは誰のものか」で決める。

| エラーの持ち主                                                                         | 使うもの                                                      |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 1つの欄で、HeroUI の部品がエラーを管理する（`TextField`、`Select` など）               | `FieldError`                                                  |
| 複数の欄のまとまり（点数の合計など）                                                   | `fieldErrorVariants` の `<span>`                              |
| 1つの欄だが、自作の部品でエラーを管理する親がいない（`PlayerSelector`、`AvatarInput`） | `fieldErrorVariants` の `<span>`                              |
| `InputOTP`                                                                             | `fieldErrorVariants` の `<span>`（HeroUI の公式例に合わせる） |
| 入力欄ではなく操作の失敗（アップロード、再送など）                                     | `toast.danger`                                                |

- **`FieldError`**: 欄の部品の一部。エラーの有無も文言も親の部品が知っているので、置くだけにして中身は書かない。
- **`<span>`**: エラーを管理する親がいないときの代わり。見た目は `FieldError` にそろえ、文言の表示と、対象との結びつけ（`id` と `aria-describedby`）は自分で書く。
- **`InputOTP` は例外**: 1つの欄だが、HeroUI の公式例がエラーを `InputOTP` の外側の `<span>` で出しているので、それに合わせる。
- **`ErrorMessage` は使わない**: `TagGroup` や `Calendar` など、フォーム以外の部品のためのもの。フォームに使うことは想定されていない。

## 書き方

### FieldError

```tsx
<TextField {...fields.name.textFieldProps}>
  <Label>名前</Label>
  <Input />
  <FieldError />
</TextField>
```

`Select` も同じ形で、`selectProps` を渡す。検証結果はこの props が渡すので、`isInvalid` は別に渡さない。

### span

```tsx
<Fieldset aria-describedby={fields.players.errors ? fields.players.errorId : undefined}>
  {/* 各欄のエラーは、それぞれの TextField の中の <FieldError /> が出す */}
  {fields.players.errors && (
    <span className={fieldErrorVariants()} data-visible id={fields.players.errorId}>
      {fields.players.errors.join("\n")}
    </span>
  )}
</Fieldset>
```

- `data-visible` がないと表示されない。
- 対象との間隔は、`TextField` と同じく親の `flex flex-col gap-1` で付ける。`Fieldset` は最初から flex なので `gap-1` だけでよい。
- 対象の `aria-describedby` は自分で書く。ただし `InputOTP` は `{...fields.x.inputOtpProps}` を渡せば付くので、書かなくてよい。
- エラー文を中に持つ部品を作るときは、HeroUI の `InputOTP` と同じ名前の `validationErrors`（`string[]`）を props で受け取り、`id` は中で `useId` を使って作る（例: `components/avatar-input.tsx`）。conform の `errorId` は、エラー文を画面側に書くときに使う。

## 実例

- `FieldError`: `app/(auth)/login/_components/login-form/index.tsx`
- 複数の欄のまとまり: `app/(main)/matches/[matchId]/_components/create-game-drawer/game-form/index.tsx`
- `InputOTP`: `app/(auth)/login/verify/_components/verify-form/index.tsx`
- props の定義: `lib/utils/form.ts`

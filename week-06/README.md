# Week 6: React + TypeScript フォーム

Phase 2 の2回目。平日1時間想定。
Week 5 で「API のレスポンスを信じすぎない」検証をやったので、
今度は逆向きに「ユーザーの入力を、送信できる形に検証・変換する」回。

フォームの値は全部 `string` で入ってくる（年齢も数字の文字列）。
**入力の型（文字列）と送信の型（数値など）を分けて**、境界で
検証と変換を済ませるのが実務の定番。

## 進め方（60分）

1. 読む（10分）: この README と各スターターのコメント
2. 実装（35分）: 6a → 6b → 6c の順
3. セルフチェック（10分）: `npm install` → `npm run check` が全部 OK
4. 提出（5分）: push して知らせる。レビューする

## 6a. バリデーション（`src/validation.ts`）

`validateSignupForm(values)` は、エラーがあれば
`Partial<Record<keyof SignupFormValues, string>>`（項目名 → メッセージ）、
なければ空オブジェクト `{}` を返す。例外は投げない。

- `name`: 前後の空白を除いて空ならエラー
- `email`: 空、または `@` を含まない／`@` の後に `.` がない形はエラー
  （厳密な正規表現は不要。実務でも最終確認は確認メールに任せる）
- `password`: 8文字未満はエラー
- `confirmPassword`: `password` と一致しなければエラー
- `age`: 空文字は OK（任意項目）。入っている場合は
  0〜150 の整数でなければエラー（`"20.5"` や `"abc"` はエラー）

ポイントは「エラーを項目ごとに持つ」こと。全部を1つの文字列に
潰すと、どの入力欄の下にメッセージを出すか分からなくなる。

## 6b. `useSignupForm` フック（`src/useSignupForm.ts`）

状態は3つだけ持つ。派生できるものは state にしない（Week 3 の復習）。

- `values`: 入力値そのもの
- `touched`: 項目ごとに「一度フォーカスが外れたか」
- `submitState`: `idle | submitting | success | error(message)` の
  判別可能ユニオン（Week 3・5 の状態設計の応用）

- `errors` は `validateSignupForm(values)` で毎回導出する（state にしない）
- 表示用エラー `visibleErrors` は `touched` の項目だけに絞る。
  入力し始めた瞬間から赤くならないための実務テクニック
- `handleChange(field, value)` はジェネリクスで項目名と値の型を
  結びつける（Week 2 の復習）。`field: K, value: SignupFormValues[K]`
- `handleSubmit(onSubmit)`:
  - 全項目を `touched` にして、エラーがあれば送信せず終了
  - エラーがなければ `submitting` → `onSubmit(toPayload(values))` を
    await → 成功で `success`、例外で `error`
  - `submitting` 中の二重送信は無視する

フックはレンダリングが必要なため、セルフチェックでは
コンパイル確認のみ。挙動はレビューでコードを読んで確認する。

## 6c. 送信ペイロードへの変換（`src/payload.ts`）

検証済みの入力を、API に送る形へ変換する境界の関数。

- `name` / `email` は前後の空白を除く。`email` は小文字化する
- `age`: 空文字なら `undefined`（キー自体を落とす）、
  入っていれば `number` に変換する
- `confirmPassword` は送らない（確認用なので API には不要）
- `password` はそのまま（空白を除いたりしない。空白もパスワードの一部）

「入力の型」と「送信の型」が違うことを型で表すのが肝。
`SignupFormValues`（全部 string）と `SignupPayload`（age は number）
を分けることで、変換し忘れがコンパイルエラーになる。

## ハマりどころ

- `Number("")` は `0` になる。空文字を先に分岐しないと
  「未入力の年齢が 0 歳」で送信される
- `Number("20.5")` は通るので、整数チェックは `Number.isInteger` で
- エラーを state に持つと、入力値とずれて古いエラーが残る。
  導出できるものは導出する
- `touched` なしで全エラーを常時表示すると、開いた瞬間に
  真っ赤なフォームになる

## レビュー観点

- エラーが項目ごとに分かれているか
- `errors` / `visibleErrors` を state にせず導出しているか
- 送信中・成功・失敗が判別可能ユニオンで表せているか
- 空文字 age と confirmPassword の扱いが境界で正しいか

# Week 7: Vitest / React Testing Library テスト

Phase 2 の3回目。平日1時間想定。
Week 5・6 で書いた「境界の検証・変換」とフォームを、今度は
**テストで守る**回。対象コードは完成済みで渡すので、書くのはテストだけ。

テストの原則は1つ：**実装の詳細ではなく、振る舞いをテストする**。
「state がどうなっているか」ではなく「ユーザーに何が見えるか /
関数が何を返すか」を assert する。そうするとリファクタで壊れない。

## 進め方（60分）

1. 読む（10分）: この README と `src/` の対象コード、`tests/` の todo 一覧
2. 実装（40分）: 7a → 7b → 7c の順に `it.todo` を本物のテストに置き換える
3. セルフチェック（5分）: `npm install` → `npm run check` が全部 OK
   （型チェック + 全テスト green + todo/skip が残っていないこと）
4. 提出（5分）: push して知らせる。レビューする

## 7a. 純粋関数の単体テスト（`tests/validation.test.ts`）

対象は Week 6 の `validateSignupForm` と `toPayload`（完成版を同梱）。
純粋関数はテストが一番書きやすく、一番効く。境界値を狙う。

- 正常系：正しい入力でエラーなし
- 境界：password 7文字はエラー / 8文字は OK、age 0 と 150 は OK /
  151 と -1 はエラー
- 罠の再発防止：age 空文字は OK、age `" "`（空白のみ）はエラー
  （Week 6 レビューで出た `Number(" ") === 0` の話。ここで固定する）
- `toPayload`：email の trim + 小文字化、age 空文字でキーが無いこと
  （`expect(payload).not.toHaveProperty("age")`）、
  confirmPassword が含まれないこと、password は trim されないこと

ヒント：正常な入力を1つ定数で持ち、`{ ...valid, age: "151" }` のように
1項目だけ変えると、テストの意図が読み取りやすい（Arrange の定番）。

## 7b. コンポーネントテスト（`tests/SignupForm.test.tsx`）

対象は `src/SignupForm.tsx`。RTL の流儀で「ユーザーの操作と見え方」で書く。

- ラベルで入力欄が引ける（`screen.getByLabelText("メールアドレス")`）
- 空のまま送信すると項目別エラーが見え、`onSubmit` は呼ばれない
- 正しく入力して送信すると `onSubmit` が変換済みペイロードで呼ばれ、
  成功メッセージが出る
- 送信中はボタンが disabled になり、二重送信できない

使う道具：`render` / `screen`（@testing-library/react）、
`userEvent.setup()` の `type` / `click`（@testing-library/user-event）。
非同期の見え方は `await screen.findByText(...)` で待つ。
`getBy*`（無ければ即エラー）と `findBy*`（出るまで待つ）の使い分けが肝。

セレクタは `getByLabelText` / `getByRole` を優先する。
class 名や DOM 構造に依存したセレクタは、見た目の変更で壊れる。

## 7c. 非同期・モック（`tests/api.test.ts`）

対象は `src/api.ts` の `signup`。本物のネットワークは叩かず、
`fetch` をモックに差し替える（引数で受け取る形にしてある）。

- 200 のときレスポンス JSON の `id` を返す
- 400 / 500 のときステータスを含むエラーで reject する
  （`await expect(signup(...)).rejects.toThrow("400")`）
- リクエストの中身：URL・method・JSON body が正しい
  （モックが受け取った引数を `vi.fn()` の呼び出し履歴で確認する）

モックは `vi.fn(async () => new Response(...))` のように作る。
`Response` は Node 標準で使える。

## ハマりどころ

- `userEvent.type` は1文字ずつ打つので `await` が要る。
  await 忘れは「たまに落ちるテスト」の元
- 非同期更新の assert は `findBy*` / `waitFor` で待つ。
  `setTimeout` で寝かせるのは最後の手段
- テスト同士が状態を共有しないこと。各テストで `render` し直す
  （RTL は自動で cleanup する設定にしてある）
- 「全部モック」すると何も守れなくなる。モックは境界（fetch）だけ

## レビュー観点

- 実装詳細ではなく振る舞いを assert しているか
- 境界値（7/8文字、0/150/151、空文字/空白のみ）を押さえているか
- セレクタが label / role 中心か
- 非同期を `findBy*` / `rejects` で正しく待っているか
- モックが境界だけに留まっているか

# Week 5: React + TypeScript API連携

Phase 2 の開始。平日1時間想定。
Week 3 の判別可能ユニオン（`idle / loading / success / error`）を、
実際の API 呼び出しの結果設計にそのまま使う回。

ネットワークには接続しない。`fetch` は引数で受け取る形（依存注入）に
してあるので、セルフチェックはモックだけで全部回る。

## 進め方（60分）

1. 読む（10分）: この README と各スターターのコメント
2. 実装（35分）: 5a → 5b → 5c の順
3. セルフチェック（10分）: `npm install` → `npm run check` が全部 OK
4. 提出（5分）: push して知らせる。レビューする

## 5a. API クライアントと結果の型（`src/apiClient.ts`）

API 連携で一番事故るのは「レスポンスの形を信じすぎる」こと。
`res.json()` の戻りは `any` 扱いされがちだが、本当は `unknown`。
**型ガードで検証してから** `User` として扱う。

- `isUser(value: unknown): value is User`
  - オブジェクトであること、`id` が number、`name` が string を確認
  - `null` は `typeof null === "object"` なので先に弾く（定番のハマり）
- `fetchUser(fetcher, id): Promise<ApiResult<User>>`
  - `ApiResult<T>` は `{ ok: true; data: T } | { ok: false; error: ApiError }`
  - `ApiError` は判別可能ユニオン:
    - `{ kind: "http"; status: number }` … レスポンスは返ったが `ok` でない
    - `{ kind: "network" }` … `fetcher` 自体が例外を投げた
    - `{ kind: "parse" }` … JSON の形が `User` と違う
  - 例外を投げず、全部 `ApiResult` で返す。呼び出し側は `if (result.ok)`
    で分岐するだけでよく、`try/catch` の書き忘れが起きない
  - `any` や、検証なしの `as User` でのごまかしは禁止
    （`in` 演算子でプロパティの存在を絞り込むと `as` なしで書ける）

## 5b. `useFetchUser` フック（`src/useFetchUser.ts`）

Week 3 の状態設計をフックにする。状態は
`idle | loading | success(User) | error(ApiError)` の判別可能ユニオン。

- `id` が `null` なら `idle` のまま何もしない
- `id` が変わったら `loading` にして `fetchUser` を呼ぶ
- **クリーンアップで古い結果を捨てる**: `id` が素早く変わったとき、
  先に投げたリクエストの結果が後から届いて上書きする競合を防ぐ。
  Week 3 のデバウンスでやった「クリーンアップで前のタイマーを捨てる」
  と同じ考え方で、ここでは `cancelled` フラグを使う
  （実務では `AbortController` で通信自体を止めるのが本筋。レビューで話す）

## 5c. クエリ文字列とリトライ判定（`src/query.ts`）

- `buildQuery(params)`: `{ q: "a b", page: 2, tag: undefined }` →
  `"?q=a+b&page=2"`。`undefined` のキーは落とす。有効なキーが
  無ければ空文字。`URLSearchParams` を使うとエンコードを任せられる
- `shouldRetry(error, attempt)`: リトライしてよいか
  - `network` はリトライ可、`parse` は不可（何度呼んでも形は直らない）
  - `http` は 5xx のみ可。4xx はクライアント側の問題なので不可
  - `attempt`（0始まり）が 2 以上なら打ち切り（最大3回まで）

## ハマりどころ

- `typeof null === "object"`。型ガードでは `value !== null` を先に
- HTTP エラー（404/500）では `fetch` は例外を投げない。
  `res.ok` を自分で見る必要がある、が API 連携最大の誤解ポイント
- `useEffect` のクリーンアップを書かないと、古い `id` の結果が
  新しい表示を上書きする。表示が一瞬巻き戻るバグの正体はだいたいこれ
- エラーを全部 `string` に潰すと、リトライ可否や表示の出し分けが
  できなくなる。`kind` で分けておくのが 5c につながる

## レビュー観点

- `unknown` を型ガードで絞れているか（`any` / `as` で逃げていないか）
- http / network / parse の3種を正しく出し分けているか
- クリーンアップで古い結果を捨てているか
- リトライ判定が「直る見込みのある失敗だけ」になっているか

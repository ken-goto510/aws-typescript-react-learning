# Week 3: React hooks の深掘りと状態設計

平日1時間想定。Week 1（型の絞り込み）と Week 2（ジェネリクス・ユーティリティ型）の応用。

## 進め方（60分）

1. 読む（10分）: この README と各スターターのコメント
2. 実装（35分）: 3a → 3b → 3c の順
3. セルフチェック（10分）: `npm install` → `npm run check` が全部 OK
4. 提出（5分）: push して知らせる。レビューする

## 3a. 非同期状態を判別可能ユニオン + useReducer で設計する（`src/fetchState.ts`）

`isLoading: boolean` / `data: T | null` / `error: string | null` の3点セットは
「loading なのに data も error もある」ようなあり得ない状態を型で許してしまう。
代わりに状態を判別可能ユニオン1つで表し、遷移を reducer（純粋関数）で書く。

- `FetchState<T>`: `idle` / `loading` / `success`（`data: T`）/ `error`（`message: string`）
- `FetchAction<T>`: `fetch` / `resolve`（`data: T`）/ `reject`（`message: string`）/ `reset`
- `fetchReducer<T>(state, action)`: switch で全ケースを処理し、default は `never` チェック（Week 1 の応用）
  - `fetch` → 常に `loading`
  - `resolve` → `success`（data を保持）
  - `reject` → `error`（message を保持）
  - `reset` → `idle`
- 元の state オブジェクトは変更しない（イミュータブル、Week 2 の応用）

コンポーネント側では `useReducer(fetchReducer, { status: "idle" })` として使う想定
（reducer 自体は React 非依存の純粋関数なのでセルフチェックで検証できる）。

## 3b. 派生状態は state に持たない（`src/selectors.ts`）

「フィルタ済みリスト」を `useState` + `useEffect` で同期するのはアンチパターン。
元データとフィルタ条件から毎回計算する純粋関数（セレクタ）にして、
コンポーネント側は必要なら `useMemo(() => selectVisibleTodos(todos, filter), [todos, filter])` で包む。

- `Todo`: `{ id: number; title: string; done: boolean }`
- `TodoFilter`: `"all" | "active" | "done"`
- `selectVisibleTodos(todos, filter)`: 条件に合うものだけを新しい配列で返す。元の配列は変更しない
- `countActive(todos)`: 未完了の件数（これも派生値なので state に持たない）

## 3c. useEffect のクリーンアップ: useDebouncedValue（`src/useDebouncedValue.ts`）

入力値が `delayMs` の間変わらなかったら確定値として返すカスタムフック。

- `useState` で確定値を保持し、`useEffect` 内で `setTimeout` を張る
- クリーンアップで `clearTimeout` する（値が変わるたびに前のタイマーを捨てるのが肝）
- 依存配列は `[value, delayMs]`

このファイルは React の型が必要なのでセルフチェックの実行対象外。`npm run check` の
コンパイル（`tsc --noEmit`）では型チェックされる。実装の正しさはレビューで見る。

## ハマりどころ

- 3a: `success` のときだけ `data` にアクセスできるのが判別可能ユニオンの旨み。
  `state.data` と書いてコンパイルエラーになるのは正しい挙動で、`state.status === "success"` で絞り込む
- 3b: `filter` の結果を元の配列に代入し直したり `sort` で破壊的に並べ替えたりしない
- 3c: クリーンアップを忘れると、古いタイマーが後から発火して古い値で上書きする（stale な更新）
- `useMemo` / `useCallback` は「重い計算」か「参照の安定が子に効く」ときだけ。
  3b のセレクタ程度なら素で呼んでもよい、という判断も含めてレビューで話す

## レビュー観点

- あり得ない状態を型で排除できているか（boolean フラグの組み合わせに戻っていないか）
- reducer / セレクタが純粋関数か（副作用・破壊的変更がないか）
- useEffect の依存配列とクリーンアップが正しいか
- `any` を使っていないか

# Week 2 課題2：ジェネリクスとユーティリティ型

平日1時間用。`any` に頼らず、型を「再利用できる形」で書けるようになる。

## 進め方（60分）
- 0〜10分：このREADMEとスターターコードを読む
- 10〜45分：課題2a〜2d を実装する
- 45〜55分：セルフチェックを実行する
- 55〜60分：コミット＆pushして、チャットで教えてレビューを受ける

## 課題2a：ジェネリクス関数 `first`
`first<T>(items: T[]): T | undefined`
- 先頭要素を返す。空配列なら `undefined`
- `number[]` でも `string[]` でも、戻り値の型が要素の型に追随すること

## 課題2b：`Pick` で型を切り取る
`User` から `id` と `name` だけを持つ `UserPreview` 型を作る。
スターターでは `Pick<User, "id">` になっているので直すこと。

## 課題2c：`Partial` で部分更新
`updateUser(user: User, patch: Partial<User>): User`
- `patch` で渡された項目だけ上書きした新しいオブジェクトを返す
- 元の `user` を変更しないこと（イミュータブル）

## 課題2d：`Record` とジェネリクス `groupBy`
1. `permissions: Record<Role, string[]>` に各ロールの権限を入れる
   （admin: read/edit/delete、editor: read/edit、viewer: read）
2. `groupBy<T>(items: T[], keyFn: (item: T) => string): Record<string, T[]>`
   キーごとに要素を振り分けたオブジェクトを返す

## セルフチェック
```bash
npm install
npm run check
```
チェックには `@ts-expect-error` を使った型レベルの確認も含まれる。
「エラーになるはずの行がエラーにならない」とコンパイルが失敗する仕組み。

## レビュー観点
- `any` を使っていないか
- ジェネリクスの型引数が実際に効いているか（戻り値が `unknown` や `any` になっていないか）
- `updateUser` が元のオブジェクトを変更していないか
- `Record<Role, ...>` で全ロールを網羅できているか

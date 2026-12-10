# Week 1 課題1：TypeScriptの型の絞り込み

平日1時間用。`any` で逃げず、ユニオン型を `typeof` と `never` で安全に扱えるようになる。

## 進め方（60分）
- 0〜10分：このREADMEとスターターコードを読む
- 10〜40分：課題1a → 1b を実装する
- 40〜55分：セルフチェックを実行する
- 55〜60分：コミット＆pushして、チャットで教えてレビューを受ける

## 仕様
`formatValue(value: string | number | undefined): string`

- 文字列 → そのまま返す
- 数値 → 文字列化して返す（`42` → `"42"`、`0` → `"0"`）
- `undefined` → `""`（空文字）を返す
- `any` を使わないこと

### 罠
`0` と `""` は falsy だが有効な値。`if (!value)` でまとめると `0` が `""` になってしまう。
`typeof` で絞り込むこと。

## 課題1a：安全な文字列化
`src/formatValue.ts` の `formatValue` を実装する。

## 課題1b：`never` チェックで将来の型追加に備える
分岐の最後に `never` チェックを入れ、将来 `boolean` がユニオンに追加されたら
コンパイルエラーで気づける形にする。

確認方法：型を一時的に `string | number | boolean | undefined` に広げて、
コンパイルエラーになることを確かめ、元に戻す。

## セルフチェック
```bash
npm install
npm run check
```

## レビュー観点
- `any` を使っていないか
- `0` / `""` の扱いが正しいか
- `never` チェックが「将来の型追加でエラーになる」位置にあるか
- `undefined` の扱いが仕様通りか

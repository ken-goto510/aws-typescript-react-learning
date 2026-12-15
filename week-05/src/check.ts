// セルフチェック。全部 OK になれば提出してよい。
// 5b のフックはレンダリングが必要なため、ここではコンパイル確認のみ。
// 挙動はレビューでコードを読んで確認する。

import { fetchUser, isUser } from "./apiClient";
import type { Fetcher } from "./apiClient";
import { buildQuery, shouldRetry } from "./query";

let failures = 0;
function expect(name: string, cond: boolean): void {
  console.log(`${cond ? "OK " : "NG "} ${name}`);
  if (!cond) failures += 1;
}

// 5a: 型ガード
expect("isUser: 正しい形", isUser({ id: 1, name: "Ken" }));
expect("isUser: null は弾く", !isUser(null));
expect("isUser: id が文字列は弾く", !isUser({ id: "1", name: "Ken" }));
expect("isUser: name 欠けは弾く", !isUser({ id: 1 }));
expect("isUser: プリミティブは弾く", !isUser(42));

const okFetcher: Fetcher = async (url) => {
  expect("fetchUser: URL が /users/7", url === "/users/7");
  return {
    ok: true,
    status: 200,
    json: async () => ({ id: 7, name: "Ken" }),
  };
};
const httpFetcher: Fetcher = async () => ({
  ok: false,
  status: 404,
  json: async () => ({}),
});
const badShapeFetcher: Fetcher = async () => ({
  ok: true,
  status: 200,
  json: async () => ({ id: "7" }),
});
const downFetcher: Fetcher = async () => {
  throw new Error("connection refused");
};

async function main(): Promise<void> {
  const ok = await fetchUser(okFetcher, 7);
  expect(
    "fetchUser: 成功は ok:true と data",
    ok.ok && ok.data.id === 7 && ok.data.name === "Ken",
  );

  const http = await fetchUser(httpFetcher, 7);
  expect(
    "fetchUser: 404 は http エラー",
    !http.ok && http.error.kind === "http" && http.error.status === 404,
  );

  const parse = await fetchUser(badShapeFetcher, 7);
  expect(
    "fetchUser: 形違いは parse エラー",
    !parse.ok && parse.error.kind === "parse",
  );

  const network = await fetchUser(downFetcher, 7);
  expect(
    "fetchUser: 例外は network エラー",
    !network.ok && network.error.kind === "network",
  );

  // 5c: クエリ文字列
  expect(
    "buildQuery: 基本とエンコード",
    buildQuery({ q: "a b", page: 2 }) === "?q=a+b&page=2",
  );
  expect(
    "buildQuery: undefined は落とす",
    buildQuery({ q: "x", tag: undefined }) === "?q=x",
  );
  expect("buildQuery: 空なら空文字", buildQuery({}) === "");
  expect(
    "buildQuery: 全部 undefined なら空文字",
    buildQuery({ tag: undefined }) === "",
  );

  // 5c: リトライ判定
  expect("shouldRetry: network は可", shouldRetry({ kind: "network" }, 0));
  expect("shouldRetry: parse は不可", !shouldRetry({ kind: "parse" }, 0));
  expect(
    "shouldRetry: 500 は可",
    shouldRetry({ kind: "http", status: 500 }, 1),
  );
  expect(
    "shouldRetry: 404 は不可",
    !shouldRetry({ kind: "http", status: 404 }, 0),
  );
  expect(
    "shouldRetry: attempt 2 で打ち切り",
    !shouldRetry({ kind: "network" }, 2),
  );

  console.log(failures === 0 ? "\n全部 OK" : `\n${failures} 件 NG`);
  if (failures > 0) process.exit(1);
}

void main();

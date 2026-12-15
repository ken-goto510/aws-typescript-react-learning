// 5c: クエリ文字列の構築とリトライ判定。どちらも純粋関数。

import type { ApiError } from "./apiClient";

// TODO: { q: "a b", page: 2, tag: undefined } → "?q=a+b&page=2"
// - undefined のキーは落とす
// - 有効なキーが無ければ "" を返す
// - URLSearchParams を使うとエンコードを任せられる
export function buildQuery(
  params: Record<string, string | number | undefined>,
): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined) {
      return; // undefined のキーは飛ばす
    }
    searchParams.append(key, String(value));
  });
  const s = searchParams.toString();
  return s === "" ? "" : `?${s}`;
}

// TODO: リトライしてよい失敗か判定する。attempt は 0 始まり。
// - attempt が 2 以上なら打ち切り（最大3回まで）
// - network は可、parse は不可
// - http は 5xx のみ可（4xx は不可）
export function shouldRetry(error: ApiError, attempt: number): boolean {
  if(attempt >= 2){
    return false;
  }
  switch(error.kind){
    case "network":
      return true;
    case "http":
      return error.status >= 500 && error.status < 600 
    case "parse":
      return false;
  }
}

// 5b: Week 3 の状態設計をフックにする。

import { useEffect, useState } from "react";
import { fetchUser } from "./apiClient";
import type { ApiError, Fetcher, User } from "./apiClient";

export type FetchUserState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; user: User }
  | { status: "error"; error: ApiError };

// TODO:
// - id が null なら idle のまま何もしない
// - id が変わったら loading にして fetchUser(fetcher, id) を呼ぶ
// - 結果が ok なら success、そうでなければ error にする
// - クリーンアップで cancelled フラグを立て、古い id の結果を捨てる
//   （id が素早く変わったときの上書き競合を防ぐ）
// - 依存配列は [fetcher, id]
export function useFetchUser(
  fetcher: Fetcher,
  id: number | null,
): FetchUserState {
  const [state] = useState<FetchUserState>({ status: "idle" });
  useEffect(() => {
    void fetchUser;
    // TODO: ここに取得処理とクリーンアップを書く
  }, [fetcher, id]);
  return state;
}

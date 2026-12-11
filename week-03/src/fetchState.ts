// 3a: 非同期状態を判別可能ユニオンで表し、遷移を reducer で書く

export type FetchState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };

export type FetchAction<T> =
  | { type: "fetch" }
  | { type: "resolve"; data: T }
  | { type: "reject"; message: string }
  | { type: "reset" };

export function fetchReducer<T>(
  state: FetchState<T>,
  action: FetchAction<T>,
): FetchState<T> {
  // TODO: switch (action.type) で全ケースを処理する。
  // - "fetch"   -> { status: "loading" }
  // - "resolve" -> { status: "success", data: action.data }
  // - "reject"  -> { status: "error", message: action.message }
  // - "reset"   -> { status: "idle" }
  // default では never チェックで網羅性を担保する（Week 1 の応用）。
  // state は変更せず、新しいオブジェクトを返すこと。
  void state;
  throw new Error("not implemented");
}

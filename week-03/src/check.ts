import { fetchReducer, type FetchState } from "./fetchState";
import { countActive, selectVisibleTodos, type Todo } from "./selectors";

function assertEq(actual: unknown, expected: unknown, label: string) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) {
    throw new Error(`${label}: expected ${e}, got ${a}`);
  }
  console.log(`OK: ${label}`);
}

// 3a: fetchReducer の状態遷移
const idle: FetchState<string[]> = { status: "idle" };
assertEq(fetchReducer(idle, { type: "fetch" }), { status: "loading" }, "idle --fetch--> loading");
assertEq(
  fetchReducer({ status: "loading" }, { type: "resolve", data: ["a", "b"] }),
  { status: "success", data: ["a", "b"] },
  "loading --resolve--> success（data保持）",
);
assertEq(
  fetchReducer({ status: "loading" }, { type: "reject", message: "network error" }),
  { status: "error", message: "network error" },
  "loading --reject--> error（message保持）",
);
assertEq(
  fetchReducer({ status: "success", data: ["a"] }, { type: "fetch" }),
  { status: "loading" },
  "success --fetch--> loading（再取得）",
);
assertEq(
  fetchReducer({ status: "error", message: "x" }, { type: "reset" }),
  { status: "idle" },
  "error --reset--> idle",
);

// 型レベルの確認: success で絞り込む前は data にアクセスできない
// （const に直接代入すると型が絞り込まれてしまうため、関数経由で受け取る）
function getState(): FetchState<number> {
  return { status: "success", data: 42 };
}
const state = getState();
if (state.status === "success") {
  assertEq(state.data, 42, "status で絞り込むと data にアクセスできる");
}
// @ts-expect-error 絞り込みなしでは data は存在しない（エラーになるのが正しい）
void state.data;

// 3b: セレクタ（派生状態）
const todos: Todo[] = [
  { id: 1, title: "牛乳を買う", done: false },
  { id: 2, title: "課題2をpush", done: true },
  { id: 3, title: "Week 3に着手", done: false },
];
assertEq(selectVisibleTodos(todos, "all").length, 3, "all は全件");
assertEq(
  selectVisibleTodos(todos, "active").map((t) => t.id),
  [1, 3],
  "active は未完了のみ",
);
assertEq(
  selectVisibleTodos(todos, "done").map((t) => t.id),
  [2],
  "done は完了のみ",
);
assertEq(countActive(todos), 2, "countActive は未完了件数");
assertEq(todos.length, 3, "元の配列は変更されていない");

console.log("all checks passed");

// 3b: 派生状態は state に持たず、元データから計算する純粋関数にする

export type Todo = {
  id: number;
  title: string;
  done: boolean;
};

export type TodoFilter = "all" | "active" | "done";

export function selectVisibleTodos(todos: Todo[], filter: TodoFilter): Todo[] {
  // TODO: filter に合う Todo だけを新しい配列で返す。
  // "all" は全件、"active" は未完了のみ、"done" は完了のみ。
  // 元の配列は変更しないこと。
  void todos;
  void filter;
  throw new Error("not implemented");
}

export function countActive(todos: Todo[]): number {
  // TODO: 未完了（done === false）の件数を返す。
  void todos;
  throw new Error("not implemented");
}

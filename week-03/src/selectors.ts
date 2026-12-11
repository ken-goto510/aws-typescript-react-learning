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
  switch(filter){
    case "all":
      return [...todos]
    case "active":
      return todos.filter((todo) => !todo.done)
    case "done":
      return todos.filter((todo) => todo.done)
    default:
      const check:never = filter;
      throw new Error();
  }
}

export function countActive(todos: Todo[]): number {
  // TODO: 未完了（done === false）の件数を返す。
  return todos.filter((todo) => !todo.done).length
}

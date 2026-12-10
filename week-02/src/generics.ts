export interface User {
  id: number;
  name: string;
  email: string;
  age: number;
}

export type Role = "admin" | "editor" | "viewer";

// 課題2a: 先頭要素を返す。空配列なら undefined
export function first<T>(items: T[]): T | undefined {
  return items[0]
}

// 課題2b: id と name だけを持つ型に直す
export type UserPreview = Pick<User, "id" | "name">;

// 課題2c: patch の項目だけ上書きした新しい User を返す（元は変更しない）
export function updateUser(user: User, patch: Partial<User>): User {
  return {...user, ...patch}
}

// 課題2d-1: 各ロールの権限を入れる
export const permissions: Record<Role, string[]> = {
  admin: ["read", "edit", "delete"],
  editor: ["read", "edit"],
  viewer: ["read"],
};

// 課題2d-2: キーごとに振り分ける
export function groupBy<T>(
  items: T[],
  keyFn: (item: T) => string,
): Record<string, T[]> {
  const response:Record<string,T[]> = {}
  items.forEach((item) => {
    const key:string = keyFn(item);
    (response[key] ??= []).push(item);
    }  
  )
  return response
}

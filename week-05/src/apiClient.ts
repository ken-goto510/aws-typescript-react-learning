// 5a: API クライアント。例外ではなく ApiResult で結果を返す。

export type User = {
  id: number;
  name: string;
};

export type ApiError =
  | { kind: "http"; status: number }
  | { kind: "network" }
  | { kind: "parse" };

export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

// fetch の最小限の形。テストではモックを渡す。
export type Fetcher = (url: string) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}>;

// TODO: value が User の形をしているか検証する型ガード。
// - null を弾く（typeof null === "object"）
// - id が number、name が string であること
export function isUser(value: unknown): value is User {
  return (
    value != null &&
    typeof value == "object" &&
    "id" in value &&
    typeof value.id == "number" &&
    "name" in value &&
    typeof value.name == "string"
  )
}

// TODO: /users/<id> を取得して ApiResult<User> を返す。
// - fetcher が例外を投げたら { ok: false, error: { kind: "network" } }
// - res.ok が false なら { ok: false, error: { kind: "http", status } }
//   （fetch は HTTP エラーでは例外を投げない）
// - json の形が User でなければ { ok: false, error: { kind: "parse" } }
// - 成功したら { ok: true, data }
export async function fetchUser(
  fetcher: Fetcher,
  id: number,
): Promise<ApiResult<User>> {
  try{
    const url:string = `/users/${id}`
    const res = await fetcher(url);
    const body = await res.json();
    if(!res.ok){
      return { ok: false, error: { kind: "http", status:res.status} }
    }
    if(!isUser(body)){
      return { ok: false, error: { kind: "parse" } }
    }
    return { ok: true,  data: body};
  }catch{
    return { ok: false, error: { kind: "network" } };
  }
}

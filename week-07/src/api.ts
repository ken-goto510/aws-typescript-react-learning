// 送信先 API。fetch を引数で受け取るので、テストでモックに差し替えられる。

import type { SignupPayload } from "./payload";

export type FetchFn = typeof fetch;

export async function signup(
  payload: SignupPayload,
  fetchFn: FetchFn = fetch,
): Promise<{ id: string }> {
  const res = await fetchFn("/api/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`signup failed: ${res.status}`);
  }
  const data: unknown = await res.json();
  if (
    typeof data !== "object" ||
    data === null ||
    typeof (data as { id?: unknown }).id !== "string"
  ) {
    throw new Error("signup failed: unexpected response");
  }
  return { id: (data as { id: string }).id };
}

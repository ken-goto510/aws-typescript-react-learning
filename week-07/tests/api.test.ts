// 7c: 非同期・モック。本物のネットワークは叩かず fetch を差し替える。

import { assert, describe, it } from "vitest";
import { expect, vi } from "vitest";
import { type FetchFn, signup } from "../src/api";
import type { SignupPayload } from "../src/payload";

describe("signup", () => {
  it("200のときレスポンスの id を返す", async () => {
    const payLoad:SignupPayload = {
      name: "kenken",
      email: "ken@gmail.com",
      password: "123456789",
      age: 15
    };
    const fetchFn = vi.fn<FetchFn>(async () => 
      new Response(JSON.stringify({ id: "u1" }), { status: 200 })
    );
    const result = await signup(payLoad,fetchFn);
    expect(result).toEqual({ id: "u1" });
  });
  it("400 のときステータスを含むエラーで reject する", async () => {
    const payLoad:SignupPayload = {
      name: "kenken",
      email: "ken@gmail.com",
      password: "123456789",
      age: 15
    };
    const fetchFn = vi.fn<FetchFn>(async () => 
      new Response(JSON.stringify({ id: "u1" }), { status: 400 })
    );
    await expect(signup(payLoad, fetchFn)).rejects.toThrow("400");
  });
  it("URL・method・JSON body が正しく送られる", async () => {
    const payLoad:SignupPayload = {
      name: "kenken",
      email: "ken@gmail.com",
      password: "123456789",
      age: 15
    };
    const fetchFn = vi.fn<FetchFn>(async () => 
      new Response(JSON.stringify({ id: "u1" }), { status: 200 })
    );
    await signup(payLoad,fetchFn);
    const [url, init] = fetchFn.mock.calls[0];
    assert(init);
    expect(url).toBe("/api/signup");
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/json" });
    // body は JSON 文字列なので、オブジェクトに戻して比べる
    expect(JSON.parse(init.body as string)).toEqual(payLoad);
  })
});

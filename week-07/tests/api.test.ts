// 7c: 非同期・モック。本物のネットワークは叩かず fetch を差し替える。

import { describe, it } from "vitest";
// import { expect, vi } from "vitest";
// import { signup } from "../src/api";

describe("signup", () => {
  it.todo("200 のときレスポンスの id を返す");
  it.todo("400 のときステータスを含むエラーで reject する");
  it.todo("URL・method・JSON body が正しく送られる");
});

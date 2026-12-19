// 7a: 純粋関数の単体テスト。it.todo を本物のテストに置き換える。
// 正常な入力を定数で持ち、1項目だけ変えて境界を狙うのが定番。

import { describe, it } from "vitest";
// import { expect } from "vitest";
// import { validateSignupForm } from "../src/validation";
// import type { SignupFormValues } from "../src/validation";
// import { toPayload } from "../src/payload";

// const valid: SignupFormValues = { ... };

describe("validateSignupForm", () => {
  it.todo("正しい入力はエラーなし");
  it.todo("password 7文字はエラー、8文字は OK");
  it.todo("age 0 と 150 は OK、151 と -1 はエラー");
  it.todo("age 空文字は OK、空白のみはエラー");
  it.todo("email に @ がない / @ の後に . がないとエラー");
  it.todo("confirmPassword が一致しないとエラー");
});

describe("toPayload", () => {
  it.todo("name / email は trim され、email は小文字化される");
  it.todo("age 空文字なら age キー自体が無い");
  it.todo("age が入っていれば number に変換される");
  it.todo("confirmPassword は含まれず、password は trim されない");
});

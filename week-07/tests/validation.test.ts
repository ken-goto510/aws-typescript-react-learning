
// 正常な入力を定数で持ち、1項目だけ変えて境界を狙うのが定番。

import { describe, it } from "vitest";
import { expect } from "vitest";
import { validateSignupForm } from "../src/validation";
import type { SignupFormValues, SignupFormErrors } from "../src/validation";
import { toPayload } from "../src/payload";
import type { SignupPayload } from "../src/payload";

const ok:SignupFormValues = {
  name: "Ken Goto",
  email: "Ken@gmail.com",
  password: "KenGoto1234",
  confirmPassword: "KenGoto1234",
  age: "26"
}

describe("validateSignupForm", () => {
  const targets: [SignupFormValues, SignupFormErrors][] = [
    // 正常系
    [ok, {}],
    // パスワードの異常系
    [{...ok, "password":"1234567", "confirmPassword":"1234567"},{password:"パスワードは8文字以上にしてください"}],
    // 年齢が0は正常系（境界）
    [{...ok, "age":"0"},{}],
    // 年齢が150は正常系（境界）
    [{...ok, "age":"150"},{}],
    // 年齢が-1の異常系
    [{...ok, "age":"-1"},{age:"年齢は0〜150の整数で入力してください"}],
    // 年齢が151の異常系
    [{...ok, "age":"151"},{age:"年齢は0〜150の整数で入力してください"}],
    // 年齢が空文字はok
    [{...ok, "age":""},{}],
    // 年齢が空白のみ
    [{...ok, "age":" "},{age:"年齢は0〜150の整数で入力してください"}],
    // メアドに@がない
    [{...ok, "email":"ken.com"},{email:"メールアドレスの形式が正しくありません"}],
    // メアドに.がない
    [{...ok, "email":"ken@com"},{email:"メールアドレスの形式が正しくありません"}],
    // confirmPasswordとPasswordが一致しない
    [{...ok,"confirmPassword":"12345678"},{"confirmPassword":"パスワードが一致しません"}]
  ]

  it.each(targets)("%o", (input, expected) => {
    expect(validateSignupForm(input)).toEqual(expected);
  });
});

describe("toPayload", () => {
  const expected: SignupPayload = {
    name: "Ken Goto",
    email: "ken@gmail.com",
    password: "KenGoto1234",
    age: 26
  }
  const { age: _, ...expectedNoAge } = expected;

  const targets: [SignupFormValues, SignupPayload][] = [
    // 正常系（age は number、confirmPassword は含まれない）
    [ok, expected],
    // name / email は前後の空白を除き、email は小文字化
    [{ ...ok, name: "  Ken Goto  ", email: "  Ken@Gmail.COM " }, expected],
    // password は trim しない
    [
      { ...ok, password: " KenGoto1234 ", confirmPassword: " KenGoto1234 " },
      { ...expected, password: " KenGoto1234 " },
    ],
    // age 空文字なら age キー自体が無い
    [{ ...ok, age: "" }, expectedNoAge],
    // age 空白のみでも age キー自体が無い
    [{ ...ok, age: "  " }, expectedNoAge],
  ]
  it.each(targets)("%o", (input, expected) => {
    // toStrictEqual: { age: undefined } と「キー無し」を区別する
    expect(toPayload(input)).toStrictEqual(expected);
  })
});

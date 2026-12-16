// セルフチェック。全部 OK になれば提出してよい。
// 6b のフックはレンダリングが必要なため、ここではコンパイル確認のみ。
// 挙動はレビューでコードを読んで確認する。

import { validateSignupForm } from "./validation";
import type { SignupFormValues } from "./validation";
import { toPayload } from "./payload";

let failures = 0;
function expect(name: string, cond: boolean): void {
  console.log(`${cond ? "OK " : "NG "} ${name}`);
  if (!cond) failures += 1;
}

const valid: SignupFormValues = {
  name: "Ken",
  email: "ken@example.com",
  password: "password123",
  confirmPassword: "password123",
  age: "30",
};

// 6a: バリデーション
expect(
  "validate: 正しい入力はエラーなし",
  Object.keys(validateSignupForm(valid)).length === 0,
);
expect(
  "validate: age 空文字は OK（任意項目）",
  Object.keys(validateSignupForm({ ...valid, age: "" })).length === 0,
);
expect(
  "validate: name 空白のみはエラー",
  validateSignupForm({ ...valid, name: "   " }).name !== undefined,
);
expect(
  "validate: email に @ がないとエラー",
  validateSignupForm({ ...valid, email: "ken.example.com" }).email !==
    undefined,
);
expect(
  "validate: email の @ の後に . がないとエラー",
  validateSignupForm({ ...valid, email: "ken@example" }).email !== undefined,
);
expect(
  "validate: password 7文字はエラー",
  validateSignupForm({
    ...valid,
    password: "short12",
    confirmPassword: "short12",
  }).password !== undefined,
);
expect(
  "validate: confirmPassword 不一致はエラー",
  validateSignupForm({ ...valid, confirmPassword: "password124" })
    .confirmPassword !== undefined,
);
expect(
  "validate: age が小数だとエラー",
  validateSignupForm({ ...valid, age: "20.5" }).age !== undefined,
);
expect(
  "validate: age が文字列だとエラー",
  validateSignupForm({ ...valid, age: "abc" }).age !== undefined,
);
expect(
  "validate: age が範囲外（151）だとエラー",
  validateSignupForm({ ...valid, age: "151" }).age !== undefined,
);
expect(
  "validate: 複数エラーは項目ごとに分かれる",
  (() => {
    const errors = validateSignupForm({
      name: "",
      email: "bad",
      password: "short",
      confirmPassword: "different",
      age: "-1",
    });
    return (
      errors.name !== undefined &&
      errors.email !== undefined &&
      errors.password !== undefined &&
      errors.confirmPassword !== undefined &&
      errors.age !== undefined
    );
  })(),
);

// 6c: ペイロード変換
const payload = toPayload({
  name: "  Ken  ",
  email: "  KEN@Example.COM ",
  password: " pass word ",
  confirmPassword: " pass word ",
  age: "30",
});
expect("toPayload: name の空白を除く", payload.name === "Ken");
expect(
  "toPayload: email は空白除去＋小文字化",
  payload.email === "ken@example.com",
);
expect(
  "toPayload: password はそのまま",
  payload.password === " pass word ",
);
expect("toPayload: age は number になる", payload.age === 30);
expect(
  "toPayload: confirmPassword は送らない",
  !("confirmPassword" in payload),
);
expect(
  "toPayload: age 空文字ならキー自体がない",
  !("age" in toPayload({ ...valid, age: "" })),
);
expect(
  "toPayload: age 空白のみでもキー自体がない",
  !("age" in toPayload({ ...valid, age: "   " })),
);

console.log(failures === 0 ? "\n全部 OK" : `\n${failures} 件 NG`);
if (failures > 0) process.exit(1);

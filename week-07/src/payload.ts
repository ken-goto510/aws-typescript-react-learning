// Week 6 の完成版。入力の型と送信の型を分ける境界の変換。

import type { SignupFormValues } from "./validation";

export type SignupPayload = {
  name: string;
  email: string;
  password: string;
  age?: number;
};

export function toPayload(values: SignupFormValues): SignupPayload {
  const payload: SignupPayload = {
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    password: values.password, // 空白もパスワードの一部。trim しない
  };
  if (values.age.trim() !== "") {
    payload.age = Number(values.age);
  }
  return payload;
}

// 6c: 検証済みの入力値を、API に送る形へ変換する境界の関数。
// 「入力の型（全部 string）」と「送信の型（age は number）」を分ける。

import type { SignupFormValues } from "./validation";

export type SignupPayload = {
  name: string;
  email: string;
  password: string;
  age?: number; // 未入力ならキー自体を落とす
};

// TODO:
// - name / email は前後の空白を除く。email は小文字化する
// - password はそのまま（空白もパスワードの一部なので除かない）
// - confirmPassword は送らない
// - age: 空文字（空白のみ含む）なら age キーを付けない。
//   入っていれば number に変換する
//   （Number("") は 0 になるので、空文字を先に分岐すること）
export function toPayload(values: SignupFormValues): SignupPayload {
  const payLoad:SignupPayload =  { name: values.name.trim(), email: values.email.trim().toLowerCase(), password: values.password};
  if(values.age.trim() !== ""){
    payLoad.age = Number(values.age);
  }
  return payLoad;
}
